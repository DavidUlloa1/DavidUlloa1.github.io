import { Block, BlockType, Color } from '../types/game.types';
import { Blocks } from '../constants/blocks';
import { SoundManager } from './SoundManager';
import { QueueManager } from './QueueManager';
import type { ModeDefinition } from './modes';

export interface PoppedCell {
    id: number;
    pos: [number, number];
    block: Block;
    rotation: number;
    variant: 'pop' | 'blast';
}

export interface ExplosionParticle {
    angle: number;
    distance: number;
}

export interface Explosion {
    id: number;
    pos: [number, number];
    block: Block;
    particles: ExplosionParticle[];
}

export const FREEZE_DURATION = 5000;
export const BOARD_WIDTH = 12;
export const BOARD_HEIGHT = 15;

const MIN_GROUP = 3;
const SUPER_BOMB_RADIUS = 4.4;

export abstract class Game {
    public width: number;
    public height: number;
    public mode: ModeDefinition;
    public soundManager: SoundManager;
    public queueManager: QueueManager;
    public updateFunc: ((state: number) => void) | null;

    public level: number;
    public period: number;
    public blocksTotal: number;

    public cache: Set<number>;
    public cacheHead: Block | undefined;
    protected hoverKey: number | null;

    public scrambleOffset: Map<number, [number, number]>;
    public popped: PoppedCell[];
    public explosions: Explosion[];
    private poppedId: number;

    public paused: boolean;
    public gameOver: boolean;
    public freezeRemaining: number;
    public shake: boolean;
    public shakeAlternator: boolean;
    public showTrophyCallback: (() => void) | null;

    constructor(mode: ModeDefinition, soundManager: SoundManager, width: number = BOARD_WIDTH, height: number = BOARD_HEIGHT) {
        this.width = width;
        this.height = height;
        this.mode = mode;
        this.soundManager = soundManager;
        this.queueManager = new QueueManager(width);
        this.updateFunc = null;

        this.level = 1;
        this.period = 1000;
        this.blocksTotal = 0;

        this.cache = new Set<number>();
        this.cacheHead = undefined;
        this.hoverKey = null;

        this.scrambleOffset = new Map();
        this.popped = [];
        this.explosions = [];
        this.poppedId = 0;

        this.paused = false;
        this.gameOver = false;
        this.freezeRemaining = 0;
        this.shake = false;
        this.shakeAlternator = true;
        this.showTrophyCallback = null;

        this.applyLevel();
    }

    public abstract blockAt(key: number): Block | undefined;
    public abstract positionOf(key: number): [number, number];
    public abstract keys(): number[];
    protected abstract neighbors(key: number): number[];
    protected abstract rowKeys(key: number): number[];
    protected abstract columnKeys(key: number): number[];
    protected abstract distance(a: number, b: number): number;
    protected abstract removeCells(keys: number[]): void;
    protected abstract settle(): void;
    protected abstract scramble(): void;
    protected abstract resetBoard(): void;
    protected abstract topRowOccupied(): boolean;
    protected abstract insertRow(blocks: Block[]): void;
    protected invert?(origin: [number, number]): void;

    public get frozen(): boolean {
        return this.freezeRemaining > 0;
    }

    public get running(): boolean {
        return !this.paused && !this.gameOver;
    }

    public didUpdate(): void {
        this.updateFunc?.(Math.random());
    }

    public showTrophy(): void {
        this.soundManager.playSound(this.soundManager.trophy_earned);
        this.showTrophyCallback?.();
    }

    public hover(key: number): void {
        this.hoverKey = key;
        this.createCache(key);
        this.didUpdate();
    }

    public unhover(): void {
        this.hoverKey = null;
        this.cache.clear();
        this.didUpdate();
    }

    public isHighlighted(key: number): boolean {
        return this.validCache() && this.cache.has(key);
    }

    protected refreshHover(): boolean {
        if (this.hoverKey == null) return false;
        const previous = this.cache;
        this.createCache(this.hoverKey);
        if (previous.size != this.cache.size) return true;
        for (const key of previous) {
            if (!this.cache.has(key)) return true;
        }
        return false;
    }

    public createCache(key: number): Set<number> {
        const value = this.blockAt(key);
        const cache = new Set<number>();
        this.cache = cache;
        this.cacheHead = value;
        if (!value) return cache;

        switch (value.type) {
            case BlockType.BLOCK: {
                const queue = [key];
                cache.add(key);
                while (queue.length > 0) {
                    for (const next of this.neighbors(queue.shift()!)) {
                        if (!cache.has(next) && this.blockAt(next)?.color == value.color) {
                            cache.add(next);
                            queue.push(next);
                        }
                    }
                }
                break;
            }
            case BlockType.BOMB:
                for (const other of this.keys()) {
                    const check = this.blockAt(other)!;
                    const hit = value.color != Color.NONE
                        ? check.color == value.color || check == Blocks.SUPER_BOMB
                        : this.distance(key, other) < SUPER_BOMB_RADIUS;
                    if (hit) cache.add(other);
                }
                break;
            case BlockType.ROW:
                this.rowKeys(key).forEach((k) => cache.add(k));
                break;
            case BlockType.RC:
                this.rowKeys(key).forEach((k) => cache.add(k));
                this.columnKeys(key).forEach((k) => cache.add(k));
                break;
            case BlockType.SCRAMBLER:
            case BlockType.HOURGLASS:
            case BlockType.GRAVITY:
                cache.add(key);
                break;
            default:
                break;
        }
        return cache;
    }

    public validCache(): boolean {
        if (this.cache.size == 0 || !this.cacheHead) return false;
        switch (this.cacheHead.type) {
            case BlockType.BLOCK:
                return this.cache.size >= MIN_GROUP;
            case BlockType.BLOCKER:
                return false;
            default:
                return true;
        }
    }

    public clear(key: number): void {
        const value = this.blockAt(key);
        if (!value || !this.cache.has(key)) return;

        if (!this.validCache()) {
            this.soundManager.playSound(this.soundManager.hit_bad);
            return;
        }

        const keys = [...this.cache];
        const sound = this.soundManager;
        for (const k of keys) {
            const block = this.blockAt(k)!;
            if (block.type == BlockType.BLOCKER) sound.playSound(sound.coin_earned);
            this.addPopped(this.positionOf(k), block, value.type == BlockType.BOMB ? 'blast' : 'pop');
        }
        const origin = this.positionOf(key);
        this.removeCells(keys);
        this.blocksTotal += keys.length;

        switch (value.type) {
            case BlockType.BLOCK:
                this.settle();
                sound.playSound(sound.hit_good);
                if (keys.length >= 35) this.showTrophy();
                if (keys.length >= 15) sound.playSound(sound.bomb_explode);
                else this.shake = false;
                break;
            case BlockType.BOMB:
                this.addExplosion(origin, value);
                this.startShake();
                this.settle();
                sound.playSound(sound.bomb_explode);
                break;
            case BlockType.ROW:
            case BlockType.RC:
                this.startShake();
                this.settle();
                sound.playSound(sound.row_bomb);
                sound.playSound(sound.bomb_explode);
                break;
            case BlockType.SCRAMBLER:
                this.shake = false;
                this.scramble();
                sound.playSound(sound.switcher);
                break;
            case BlockType.GRAVITY:
                this.shake = false;
                if (this.invert) this.invert(origin);
                else this.settle();
                sound.playSound(sound.switcher);
                break;
            case BlockType.HOURGLASS:
                this.freezeRemaining = FREEZE_DURATION;
                this.shake = false;
                this.settle();
                sound.playSound(sound.coin_earned);
                break;
        }

        if (this.keys().length == 0) this.showTrophy();
        this.cache.clear();
        this.hoverKey = null;
        this.didUpdate();
    }

    private startShake(): void {
        this.shake = true;
        this.shakeAlternator = !this.shakeAlternator;
    }

    public pushQueue(): boolean | undefined {
        return this.push(this.queueManager, (blocks) => this.insertRow(blocks));
    }

    protected push(queue: QueueManager, insert: (blocks: Block[]) => void): boolean | undefined {
        if (this.topRowOccupied()) {
            this.endGame();
            return true;
        }

        this.scrambleOffset.clear();
        insert(Array.from({ length: this.width }, (_, i) => queue.getBlock(i)));

        if (this.topRowOccupied()) {
            this.soundManager.playSound(this.soundManager.blocks_near_top);
        }
        this.cache.clear();
        queue.createQueue();
    }

    private addPopped(pos: [number, number], block: Block, variant: PoppedCell['variant']): void {
        const magnitude = 20 + Math.random() * 40;
        const rotation = Math.random() < 0.5 ? -magnitude : magnitude;
        this.popped.push({ id: this.poppedId++, pos, block, rotation, variant });
    }

    public removePopped(id: number): void {
        this.popped = this.popped.filter((cell) => cell.id !== id);
        this.didUpdate();
    }

    private addExplosion(pos: [number, number], block: Block): void {
        const count = 18;
        const offset = Math.random() * Math.PI * 2;
        const particles = Array.from({ length: count }, (_, i) => ({
            angle: offset + (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.3,
            distance: 3.6 + Math.random() * 1.0,
        }));
        this.explosions.push({ id: this.poppedId++, pos, block, particles });
    }

    public removeExplosion(id: number): void {
        this.explosions = this.explosions.filter((explosion) => explosion.id !== id);
        this.didUpdate();
    }

    public endGame(): void {
        this.gameOver = true;
        this.soundManager.playSound(this.soundManager.you_lose);
        this.soundManager.classic?.[1].stop();
        this.didUpdate();
    }

    public reset(): void {
        this.resetBoard();
        this.queueManager.reset();
        this.level = 1;
        this.blocksTotal = 0;
        this.cache.clear();
        this.hoverKey = null;
        this.scrambleOffset.clear();
        this.popped = [];
        this.explosions = [];
        this.gameOver = false;
        this.freezeRemaining = 0;
        this.applyLevel();
        this.soundManager.playSound(this.soundManager.classic);
        this.layer(5);
        this.didUpdate();
    }

    public applyLevel(): void {
        const config = this.mode.level(this.level);
        this.period = config.period;
        this.queueManager.configure(config);
    }

    public nextLevel(): void {
        this.level++;
        this.applyLevel();
    }

    public layer(n: number): void {
        this.queueManager.createQueue();
        for (let i = 0; i < n; i++) {
            this.pushQueue();
        }
    }
}
