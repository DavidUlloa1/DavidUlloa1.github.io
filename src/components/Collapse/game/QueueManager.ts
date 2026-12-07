import * as math from 'mathjs';
import { Matrix } from 'mathjs';

import { Block } from '../types/game.types';
import { Blocks, COLOR_BLOCKS } from '../constants/blocks';
import { LevelConfig, SpecialPool } from './levels';

export class QueueManager {
    public queue: Matrix;
    private normals: Block[];
    private specials: SpecialPool[];
    private specialRate: number;
    private blockerRate: number;
    private width: number;

    constructor(width: number) {
        this.width = width;
        this.queue = math.zeros(this.width) as Matrix;
        this.normals = [Blocks.RED, Blocks.BLUE, Blocks.GREEN];
        this.specials = [];
        this.specialRate = 0;
        this.blockerRate = 0;
    }

    public configure(config: LevelConfig): void {
        this.normals = config.colors.map((color) => COLOR_BLOCKS[color]);
        this.specials = config.specials.filter((pool) => pool.blocks.length > 0 && pool.weight > 0);
        this.specialRate = config.specialRate;
        this.blockerRate = config.blockerRate;
    }

    private pickSpecial(): Block {
        const total = this.specials.reduce((sum, pool) => sum + pool.weight, 0);
        let roll = Math.random() * total;
        for (const pool of this.specials) {
            roll -= pool.weight;
            if (roll < 0) {
                return pool.blocks[Math.floor(Math.random() * pool.blocks.length)];
            }
        }
        const last = this.specials[this.specials.length - 1];
        return last.blocks[Math.floor(Math.random() * last.blocks.length)];
    }

    public createQueue(): void {
        for (let i = 0; i < this.width; i++) {
            const seed = Math.random() * 100;
            if (seed < this.specialRate && this.specials.length > 0) {
                this.setBlock(i, this.pickSpecial());
            }
            else if (seed >= this.specialRate && seed < this.specialRate + this.blockerRate) {
                this.setBlock(i, Blocks.BLOCKER);
            }
            else {
                this.setBlock(i, this.normals[Math.floor(Math.random() * this.normals.length)]);
            }
        }
    }

    public reset(): void {
        this.queue = math.zeros(this.width) as Matrix;
    }

    public getBlock(index: number): Block {
        return this.queue.get([index]);
    }

    public setBlock(index: number, block: Block): void {
        this.queue.set([index], block);
    }
}
