import * as math from 'mathjs';
import { Matrix } from 'mathjs';

import { Block } from '../types/game.types';
import { BOARD_HEIGHT, Game } from './Game';
import { SoundManager } from './SoundManager';
import type { ModeDefinition } from './modes';
import { shuffle } from '../utils/shuffle';

export class Grid extends Game {
    public grid: Matrix;
    public fallDuration: number[][];
    public slideDuration: number[];
    public animationId: number;

    constructor(mode: ModeDefinition, soundManager: SoundManager, height: number = BOARD_HEIGHT) {
        super(mode, soundManager, undefined, height);
        this.grid = math.zeros(this.width, this.height) as Matrix;
        this.fallDuration = [];
        this.slideDuration = this.zeroSlides();
        this.animationId = 0;
    }

    private zeroSlides(): number[] {
        return Array.from({ length: this.width }, () => 0);
    }

    public index(position: [number, number]): number {
        return position[1] * this.width + position[0];
    }

    public unindex(ind: number): [number, number] {
        return [ind % this.width, Math.floor(ind / this.width)];
    }

    private inBounds([x, y]: [number, number]): boolean {
        return x >= 0 && x < this.width && y >= 0 && y < this.height;
    }

    public get(x: number, y: number): Block | 0 {
        return this.grid.get([x, y]);
    }

    public blockAt(key: number): Block | undefined {
        const pos = this.unindex(key);
        if (!this.inBounds(pos)) return undefined;
        return this.get(pos[0], pos[1]) || undefined;
    }

    public positionOf(key: number): [number, number] {
        return this.unindex(key);
    }

    public keys(): number[] {
        const keys: number[] = [];
        for (let i = 0; i < this.width; i++) {
            for (let j = 0; j < this.height; j++) {
                if (this.get(i, j) != 0) keys.push(this.index([i, j]));
            }
        }
        return keys;
    }

    protected neighbors(key: number): number[] {
        const [x, y] = this.unindex(key);
        return ([[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]] as [number, number][])
            .filter((pos) => this.inBounds(pos) && this.get(pos[0], pos[1]) != 0)
            .map((pos) => this.index(pos));
    }

    protected rowKeys(key: number): number[] {
        const y = this.unindex(key)[1];
        return this.keys().filter((k) => this.unindex(k)[1] == y);
    }

    protected columnKeys(key: number): number[] {
        const x = this.unindex(key)[0];
        return this.keys().filter((k) => this.unindex(k)[0] == x);
    }

    protected distance(a: number, b: number): number {
        const [ax, ay] = this.unindex(a);
        const [bx, by] = this.unindex(b);
        return Math.hypot(ax - bx, ay - by);
    }

    protected removeCells(keys: number[]): void {
        keys.forEach((key) => this.grid.set(this.unindex(key), 0));
    }

    protected settle(): void {
        this.gravity();
    }

    protected resetBoard(): void {
        this.grid = math.zeros(this.width, this.height) as Matrix;
        this.fallDuration = [];
        this.slideDuration = this.zeroSlides();
    }

    protected topRowOccupied(): boolean {
        for (let i = 0; i < this.width; i++) {
            if (this.get(i, this.height - 1) != 0) return true;
        }
        return false;
    }

    protected insertRow(blocks: Block[]): void {
        this.fallDuration = [];
        this.slideDuration = this.zeroSlides();
        for (let i = 0; i < this.width; i++) {
            for (let j = this.height - 1; j > 0; j--) {
                this.grid.set([i, j], this.get(i, j - 1));
            }
            this.grid.set([i, 0], blocks[i]);
        }
    }

    private gravity(): Block[] {
        const found: Block[] = [];
        let foundFall = false;
        this.animationId++;
        this.scrambleOffset.clear();
        this.fallDuration = [];
        this.slideDuration = this.zeroSlides();

        for (let i = 0; i < this.width; i++) {
            let head = 0;
            let foundEmpty = false;
            const fallHeights = [];
            for (let j = 0; j < this.height; j++) {
                const block = this.get(i, j);
                if (block !== 0) {
                    found.push(block);
                    this.grid.set([i, head++], block);
                    fallHeights.push(j - head + 1);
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
            this.collapseHalf(this.width / 2 - 1, -1, -1);
            this.collapseHalf(this.width / 2, this.width, 1);
        }
        return found;
    }

    private collapseHalf(start: number, end: number, step: number): void {
        let head = start;
        for (let i = start; i != end; i += step) {
            if (this.get(i, 0) !== 0) {
                for (let j = 0; j < this.height; j++) {
                    this.grid.set([head, j], this.get(i, j));
                }
                this.fallDuration[head] = this.fallDuration[i];
                this.slideDuration[head] = head - i;
                head += step;
            }
        }
        for (let i = head; i != end; i += step) {
            for (let j = 0; j < this.height; j++) {
                this.grid.set([i, j], 0);
            }
            this.fallDuration[i] = [];
        }
    }

    protected scramble(): void {
        const origins: [number, number][] = [];
        for (let i = 0; i < this.width; i++) {
            for (let j = 0; j < this.height; j++) {
                if (this.get(i, j) != 0) origins.push([i, j]);
            }
        }

        const found = this.gravity();
        const order = shuffle(found.map((_, k) => k));

        let index = 0;
        for (let i = 0; i < this.width; i++) {
            for (let j = 0; j < this.height && this.get(i, j) != 0; j++) {
                const k = order[index++];
                this.grid.set([i, j], found[k]);
                const [ox, oy] = origins[k];
                this.scrambleOffset.set(this.index([i, j]), [ox - i, oy - j]);
            }
        }

        this.fallDuration = [];
        this.slideDuration = this.zeroSlides();
    }
}
