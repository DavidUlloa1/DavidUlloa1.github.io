import { Block } from '../types/game.types';
import { Grid } from './Grid';
import { QueueManager } from './QueueManager';
import { SoundManager } from './SoundManager';
import type { ModeDefinition } from './modes';
import { shuffle } from '../utils/shuffle';

const RELAPSE_HEIGHT = 14;

export interface RelapseCell {
    id: number;
    block: Block;
}

export interface Motion {
    fall: number;
    slide: number;
}

type Side = 'bottom' | 'top';

interface Column {
    bottom: (RelapseCell | null)[];
    top: (RelapseCell | null)[];
}

function emptyColumn(): Column {
    return { bottom: [], top: [] };
}

function present(cell: RelapseCell | null): cell is RelapseCell {
    return cell != null;
}

export class Relapse extends Grid {
    public columns: Column[];
    public motion: Map<number, Motion>;
    public topQueueManager: QueueManager;
    public inverted: boolean;
    private nextId: number;

    constructor(mode: ModeDefinition, soundManager: SoundManager) {
        super(mode, soundManager, RELAPSE_HEIGHT);
        this.columns = Array.from({ length: this.width }, emptyColumn);
        this.motion = new Map();
        this.topQueueManager = new QueueManager(this.width);
        this.nextId = 0;
        this.inverted = false;
        this.applyLevel();
    }

    private sideAt(x: number, y: number): Side | null {
        const column = this.columns[x];
        if (!column) return null;
        if (y < column.bottom.length) return 'bottom';
        if (y >= this.height - column.top.length) return 'top';
        return null;
    }

    public cellAt(x: number, y: number): RelapseCell | null {
        const side = this.sideAt(x, y);
        if (side == 'bottom') return this.columns[x].bottom[y];
        if (side == 'top') return this.columns[x].top[this.height - 1 - y];
        return null;
    }

    public get(x: number, y: number): Block | 0 {
        return this.cellAt(x, y)?.block ?? 0;
    }

    protected neighbors(key: number): number[] {
        const side = this.sideAt(...this.unindex(key));
        return super.neighbors(key).filter((k) => this.sideAt(...this.unindex(k)) == side);
    }

    private positions(): Map<number, [number, number]> {
        const map = new Map<number, [number, number]>();
        this.columns.forEach((column, x) => {
            column.bottom.forEach((cell, y) => {
                if (cell) map.set(cell.id, [x, y]);
            });
            column.top.forEach((cell, t) => {
                if (cell) map.set(cell.id, [x, this.height - 1 - t]);
            });
        });
        return map;
    }

    protected removeCells(keys: number[]): void {
        for (const key of keys) {
            const [x, y] = this.unindex(key);
            const side = this.sideAt(x, y);
            if (side == 'bottom') this.columns[x].bottom[y] = null;
            else if (side == 'top') this.columns[x].top[this.height - 1 - y] = null;
        }
    }

    protected settle(): void {
        this.rearrange(null);
    }

    protected invert(origin: [number, number]): void {
        this.rearrange(this.sideAt(...origin));
    }

    private rearrange(flip: Side | null): void {
        const before = this.positions();
        for (const column of this.columns) {
            const bottom = column.bottom.filter(present);
            const top = column.top.filter(present);
            column.bottom = flip == 'bottom' ? [] : flip == 'top' ? [...bottom, ...top.reverse()] : bottom;
            column.top = flip == 'top' ? [] : flip == 'bottom' ? [...top, ...bottom.reverse()] : top;
        }
        this.collapseColumns();
        this.animate(before);
        this.inverted = flip != null;
    }

    private collapseColumns(): void {
        let changed = true;
        while (changed) {
            const bottom = this.collapseSide('bottom');
            const top = this.collapseSide('top');
            changed = bottom || top;
        }
    }

    private collapseSide(side: Side): boolean {
        const other: Side = side == 'bottom' ? 'top' : 'bottom';
        const half = this.width / 2;
        let moved = false;
        for (const [start, end, step] of [[half - 1, -1, -1], [half, this.width, 1]]) {
            let head = start;
            for (let i = start; i != end; i += step) {
                const stack = this.columns[i][side];
                if (stack.length == 0) continue;
                let target = i;
                while (target != head && this.columns[target - step][other].length + stack.length <= this.height) {
                    target -= step;
                }
                if (target != i) {
                    this.columns[target][side] = stack;
                    this.columns[i][side] = [];
                    moved = true;
                }
                head = target + step;
            }
        }
        return moved;
    }

    private animate(before: Map<number, [number, number]>): void {
        this.animationId++;
        this.motion.clear();
        this.scrambleOffset.clear();
        let fell = false;
        for (const [id, [x, y]] of this.positions()) {
            const origin = before.get(id);
            if (!origin) continue;
            const motion = { fall: origin[1] - y, slide: x - origin[0] };
            if (motion.fall != 0) fell = true;
            this.motion.set(id, motion);
        }
        if (fell) this.soundManager.playSound(this.soundManager.block_fall);
    }

    protected scramble(): void {
        const before = this.positions();
        this.rearrange(null);
        const cells = shuffle(this.columns.flatMap((column) => [...column.bottom, ...column.top]));
        let i = 0;
        for (const column of this.columns) {
            column.bottom = column.bottom.map(() => cells[i++]);
            column.top = column.top.map(() => cells[i++]);
        }
        this.motion.clear();
        for (const [id, [x, y]] of this.positions()) {
            const [ox, oy] = before.get(id)!;
            this.scrambleOffset.set(id, [ox - x, oy - y]);
        }
    }

    protected resetBoard(): void {
        super.resetBoard();
        this.columns = Array.from({ length: this.width }, emptyColumn);
        this.motion.clear();
    }

    protected topRowOccupied(): boolean {
        return this.columns.some((column) => column.bottom.length + column.top.length >= this.height);
    }

    private insert(blocks: Block[], side: Side): void {
        this.motion.clear();
        this.columns.forEach((column, i) => column[side].unshift({ id: this.nextId++, block: blocks[i] }));
    }

    protected insertRow(blocks: Block[]): void {
        this.insert(blocks, 'bottom');
    }

    public pushTop(): boolean | undefined {
        return this.push(this.topQueueManager, (blocks) => this.insert(blocks, 'top'));
    }

    public applyLevel(): void {
        super.applyLevel();
        this.topQueueManager?.configure(this.mode.level(this.level));
    }

    public layer(n: number): void {
        const half = Math.ceil(n / 2);
        super.layer(half);
        this.topQueueManager.createQueue();
        for (let i = 0; i < half; i++) {
            this.pushTop();
        }
    }
}
