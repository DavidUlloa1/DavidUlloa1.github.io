import * as math from 'mathjs';
import { Matrix } from 'mathjs';

import { Block } from '../types/game.types';
import { Blocks } from '../constants/blocks';

export class QueueManager {
    public queue: Matrix;
    private normals: Block[];
    private specials: Block[];
    private width: number;

    constructor(width: number) {
        this.width = width;
        this.queue = math.zeros(this.width) as Matrix;
        this.normals = [Blocks.RED, Blocks.BLUE, Blocks.GREEN];
        this.specials = [Blocks.RED_BOMB, Blocks.BLUE_BOMB, Blocks.GREEN_BOMB, Blocks.SUPER_BOMB];
    }

    public createQueue(): void {
        for (let i = 0; i < this.width; i++) {
            const seed = Math.random() * 100;
            if (seed < 97.5 || this.specials.length == 0) {
                this.setBlock(i, this.normals[Math.floor(Math.random() * this.normals.length)]);
            }
            else {
                this.setBlock(i, this.specials[Math.floor(Math.random() * this.specials.length)]);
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

