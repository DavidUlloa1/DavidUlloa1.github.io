import * as math from 'mathjs';
import { Matrix } from 'mathjs';

import { Block, BlockType, Color } from '../types/game.types';
import { Blocks } from '../constants/blocks';
import { SoundManager } from './SoundManager';
import { QueueManager } from './QueueManager';
import { CLASSIC, ModeDefinition } from './modes';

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

export class Grid {
    public width: number;
    public height: number;
    public grid: Matrix;
    public prevGrid: Matrix;
    public diff: Matrix;
    public queueManager: QueueManager;

    public fallDuration: number[][];
    public slideDuration: number[];
    public scrambleOffset: Map<number, [number, number]>;
    public animationId: number;

    public popped: PoppedCell[];
    private poppedId: number;
    public explosions: Explosion[];

    private state: number;
    public updateFunc: ((state: number) => void) | null;
    public mode: ModeDefinition;
    public level: number;
    public period: number;
    public blocksTotal: number;

    public cache: Set<number>;
    public cacheHead: Block | undefined;

    public soundManager: SoundManager;

    public paused: boolean;
    public active: boolean;
    public stunned: boolean;
    public gameOver: boolean;
    public freezeRemaining: number;

    public shake: boolean;
    public shakeAlternator: boolean;

    public showTrophyCallback: (() => void) | null;

    constructor(width: number, height: number, updateFunc: ((state: number) => void) | null) {
        this.width = width;
        this.height = height;
        this.updateFunc = updateFunc;

        this.grid = math.zeros(this.width, this.height) as Matrix;
        this.prevGrid = math.zeros(this.width, this.height) as Matrix;
        this.diff = math.zeros(this.width, this.height) as Matrix;
        this.queueManager = new QueueManager(this.width);
        this.state = 0;
        this.mode = CLASSIC;
        this.level = 1;
        this.period = 1000;
        this.blocksTotal = 0;
        this.applyLevel();

        this.cache = new Set<number>();
        this.fallDuration = [];
        this.slideDuration = Array.from({length: this.width}, () => 0);
        this.scrambleOffset = new Map();
        this.animationId = 0;

        this.popped = [];
        this.poppedId = 0;
        this.explosions = [];

        this.soundManager = new SoundManager();
        this.paused = false;
        this.active = false;
        this.stunned = false;
        this.gameOver = false;
        this.freezeRemaining = 0;

        this.shake = false;
        this.shakeAlternator = true;

        this.showTrophyCallback = null;
    }

    public showTrophy(): void {
        if (this.showTrophyCallback) {
            this.showTrophyCallback();
        }
    }

    public pushQueue(): boolean | undefined {
        this.fallDuration = [];
        this.scrambleOffset.clear();
        this.slideDuration = Array.from({length: this.width}, () => 0);
        for (let i = 0; i < this.width; i++) {
            if (this.grid.get([i, this.height-1]) != 0) {
                this.endGame();
                return true;
            }
        }

        this.diff = math.zeros(this.width, this.height) as Matrix;

        for (let i = 0; i < this.width; i++) {
            for (let j = this.height-1; j > 0; j--) {
                this.grid.set([i, j], this.grid.get([i, j-1]));
            }
        }

        for (let i = 0; i < this.width; i++) {
            this.grid.set([i, 0], this.queueManager.getBlock(i));
        }

        for (let i = 0; i < this.width; i++) {
            if (this.grid.get([i, this.height-1]) != 0) {
                this.soundManager.playSound(this.soundManager.blocks_near_top);
            }
        }
        this.cache.clear();

        this.queueManager.createQueue();
    }

    public gravity(doList: boolean = false): Block[] | undefined {
        const found = [];
        let foundFall = false;
        this.animationId++;
        this.scrambleOffset.clear();
        this.fallDuration = [];
        this.slideDuration = Array.from({length: this.width}, () => 0);
        for (let i = 0; i < this.width; i++) {
            let head = 0;
            let foundEmpty = false;
            const fallHeights = [];
            for (let j = 0; j < this.height; j++) {
                if (this.prevGrid.get([i, j]) != 0 && this.grid.get([i, j]) == 0) {
                    this.diff.set([i, j], this.prevGrid.get([i, j]));
                }
                else {
                    this.diff.set([i, j], 0);
                }

                if (this.grid.get([i, j]) !== 0) {
                    found.push(this.grid.get([i, j]));
                    this.grid.set([i, head++], this.grid.get([i, j]));
                    fallHeights.push(j-head+1);
                    if (foundEmpty) foundFall = true;
                }
                else {
                    foundEmpty = true;
                }
            }
            for (let j = head; j < this.height; j++) {
                this.grid.set([i, j], 0);
            }
            this.fallDuration.push(fallHeights);
        }

        if (foundFall) this.soundManager.playSound(this.soundManager.block_fall);

        if (found.length > 0) {
            let head = this.width / 2 - 1;
            for (let i = this.width/2 - 1; i >= 0; i--) {
                if (this.grid.get([i, 0]) !== 0) {
                    for (let j = 0; j < this.height; j++) {
                        this.grid.set([head, j], this.grid.get([i, j]));
                    }
                    this.fallDuration[head] = this.fallDuration[i];
                    this.slideDuration[head] = head-- - i;
                }
            }
            for (let i = head; i >= 0; i--) {
                for (let j = 0; j < this.height; j++) {
                    this.grid.set([i, j], 0);
                }
                this.fallDuration[i] = [];
            }

            head = this.width / 2;
            for (let i = this.width/2; i < this.width; i++) {
                if (this.grid.get([i, 0]) !== 0) {
                    for (let j = 0; j < this.height; j++) {
                        this.grid.set([head, j], this.grid.get([i, j]));
                    }
                    this.fallDuration[head] = this.fallDuration[i];
                    this.slideDuration[head] = head++ - i;
                }
            }
            for (let i = head; i < this.width; i++) {
                for (let j = 0; j < this.height; j++) {
                    this.grid.set([i, j], 0);
                }
                this.fallDuration[i] = [];
            }
        }
        else {
            this.soundManager.playSound(this.soundManager.trophy_earned);
            this.showTrophy();
        }

        if (doList) {
            return found;
        }
    }

    public index(position: [number, number]): number {
        return position[1] * this.width + position[0];
    }

    public unindex(ind: number): [number, number] {
        return [(ind % this.width), math.floor(ind / this.width)];
    }

    public createCache(x: number, y: number): Set<number> {
        const cache: Set<number> = new Set<number>();
        const value: Block = this.grid.get([x, y]);

        switch (value.type) {
            case BlockType.BLOCK: {
                const queue: [number, number][] = new Array<[number, number]>();
                const seen: Set<number> = new Set<number>();

                queue.push([x, y]);
                seen.add(y * this.width + x);
                cache.add(this.index([x, y]));

                while (queue.length > 0) {
                    const place = queue.shift()!;
                    for (const i of [-1, 0, 1]) {
                        for (const j of [-1, 0, 1]) {
                            if (i*j == 0 && i + j != 0) {
                                try {
                                    const shift:[number, number] = [place[0] + i, place[1] + j];
                                    const id = shift[1] * this.width + shift[0];
                                    if (!seen.has(id) && this.grid.get(shift) != 0 && this.grid.get(shift).color == value.color) {
                                        seen.add(id);
                                        queue.push(shift);
                                        cache.add(this.index(shift));
                                    }
                                }
                                catch {}
                            }
                        }
                    }
                }
                break;}
            case BlockType.BOMB: {
                for (let i = 0; i < this.width; i++) {
                    for (let j = 0; j < this.height; j++) {
                        const check = this.grid.get([i, j]);
                        if (value.color != Color.NONE) {
                            if (check != 0 && (check.color == value.color || check == Blocks.SUPER_BOMB)) {
                                cache.add(this.index([i, j]));
                            }
                        }
                        else {
                            if (check != 0 && ((i-x)**2 + (j-y)**2)**(0.5) < 4.4) {
                                cache.add(this.index([i, j]));
                            }
                        }
                    }
                }
                break;}
            case BlockType.BLOCKER:
                break;
            case BlockType.ROW: {
                for (let i = 0; i < this.width; i++) {
                    if (this.grid.get([i, y]) != 0) {
                        cache.add(this.index([i, y]));
                    }
                }
                break;}
            case BlockType.RC: {
                for (let i = 0; i < this.width; i++) {
                    if (this.grid.get([i, y]) != 0) {
                        cache.add(this.index([i, y]));
                    }
                }
                for (let j = 0; j < this.height; j++) {
                    if (this.grid.get([x, j]) != 0 && j != y) {
                        cache.add(this.index([x, j]));
                    }
                }
                break;}
            case BlockType.SCRAMBLER:
            case BlockType.HOURGLASS:
                cache.add(this.index([x, y]));
                break;
            default:
                break;
        }

        this.cache = cache;
        this.cacheHead = this.grid.get([x, y]);
        return cache;
    }

    public validCache(): boolean {
        if (this.cache.size == 0) { return false; }

        const value: Block = this.cacheHead!;

        switch (value.type) {
            case BlockType.BLOCK:
                return this.cache.size >= 3;
            case BlockType.BOMB:
                return true;
            case BlockType.ROW:
                return true;
            case BlockType.RC:
                return true;
            case BlockType.BLOCKER:
                return false;
            case BlockType.SCRAMBLER:
                return true;
            case BlockType.HOURGLASS:
                return true;
        }
    }

    public clear(x:number, y:number): void {
        this.prevGrid = this.grid.clone();
        const value: Block = this.grid.get([x, y]);

        this.cache.forEach((x: number) => {
            const check = this.grid.get(this.unindex(x)) as Block;
            if (check.type == BlockType.BLOCKER) {
                this.soundManager.playSound(this.soundManager.coin_earned);
            }
            if (!(check.type == BlockType.BLOCK && this.cache.size < 3)) {
                this.addPopped(this.unindex(x), check, value.type == BlockType.BOMB ? 'blast' : 'pop');
                this.grid.set(this.unindex(x), 0);
            }
        })

        switch (value.type) {
            case BlockType.BLOCK:
                if (this.cache.size < 3) {
                    this.soundManager.playSound(this.soundManager.hit_bad);
                    break;
                }

                this.gravity();
                this.soundManager.playSound(this.soundManager.hit_good);

                if (this.cache.size >= 35) {
                    this.soundManager.playSound(this.soundManager.trophy_earned);
                    this.showTrophy();
                }
                if (this.cache.size >= 15) {
                    this.soundManager.playSound(this.soundManager.bomb_explode);
                }
                else {
                    this.shake = false;
                }

                this.blocksTotal += this.cache.size;
                this.cache.clear();
                this.didUpdate();
                break;
            case BlockType.BOMB:
                this.addExplosion([x, y], value);
                this.shake = true;
                this.shakeAlternator = !this.shakeAlternator;
                this.blocksTotal += this.cache.size;
                this.gravity();
                this.soundManager.playSound(this.soundManager.bomb_explode);
                this.cache.clear();
                this.didUpdate();
                break;
            case BlockType.BLOCKER:
                this.soundManager.playSound(this.soundManager.hit_bad);
                break;
            case BlockType.ROW:
                this.shake = true;
                this.shakeAlternator = !this.shakeAlternator;
                this.blocksTotal += this.cache.size;
                this.gravity();
                this.soundManager.playSound(this.soundManager.row_bomb);
                this.soundManager.playSound(this.soundManager.bomb_explode);
                this.cache.clear();
                this.didUpdate();
                break;
            case BlockType.RC:
                this.shake = true;
                this.shakeAlternator = !this.shakeAlternator;
                this.blocksTotal += this.cache.size;
                this.gravity();
                this.soundManager.playSound(this.soundManager.row_bomb);
                this.soundManager.playSound(this.soundManager.bomb_explode);
                this.cache.clear();
                this.didUpdate();
                break;
            case BlockType.SCRAMBLER: {
                const origins: [number, number][] = [];
                for (let i = 0; i < this.width; i++) {
                    for (let j = 0; j < this.height; j++) {
                        if (this.grid.get([i, j]) != 0) origins.push([i, j]);
                    }
                }

                const found = this.gravity(true)!;
                const order = found.map((_, k) => k);

                for (let i = 0; i < order.length-1; i++) {
                    const j = Math.floor(Math.random()*(order.length - i)) + i;
                    [order[i], order[j]] = [order[j], order[i]];
                }

                let index = 0;
                for (let i = 0; i < this.width; i++) {
                    for (let j = 0; j < this.height; j++) {
                        if (this.grid.get([i, j]) != 0) {
                            const k = order[index++];
                            this.grid.set([i, j], found[k]);
                            const [ox, oy] = origins[k];
                            this.scrambleOffset.set(this.index([i, j]), [ox - i, oy - j]);
                        }
                        else {
                            break;
                        }
                    }
                }

                this.fallDuration = [];
                this.slideDuration = Array.from({length: this.width}, () => 0);
                this.shake = false;
                this.blocksTotal++;
                this.soundManager.playSound(this.soundManager.switcher);
                this.cache.clear();
                this.didUpdate();
                break;}
            case BlockType.HOURGLASS:
                this.freezeRemaining = FREEZE_DURATION;
                this.shake = false;
                this.blocksTotal++;
                this.gravity();
                this.soundManager.playSound(this.soundManager.coin_earned);
                this.cache.clear();
                this.didUpdate();
                break;
            default:
                break;
        }
    }


    private addPopped(pos: [number, number], block: Block, variant: PoppedCell['variant'] = 'pop'): void {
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

    public reset():void {
        this.grid = math.zeros(this.width, this.height) as Matrix;
        this.queueManager.reset();
        this.level = 1;
        this.blocksTotal = 0;
        this.fallDuration = [];
        this.slideDuration = Array.from({length: this.width}, () => 0);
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

    public start(mode: ModeDefinition): void {
        this.mode = mode;
        this.reset();
    }

    public get frozen(): boolean {
        return this.freezeRemaining > 0;
    }

    public didUpdate(): void {
        this.state = Math.random();
        this.updateFunc?.(this.state);
    }

    public set(x:number, y: number, value: Block | 0) {
        math.subset(this.grid, math.index(x, y));
        this.grid.set([x, y], value);
    }

    public layer(n: number): void {
        this.queueManager.createQueue();
        for (let i = 0; i < n; i++) {
            this.pushQueue();
        }
    }
}

