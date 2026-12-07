import { Block } from '../types/game.types';
import { Game } from './Game';
import { SoundManager } from './SoundManager';
import type { ModeDefinition } from './modes';
import { shuffle } from '../utils/shuffle';

export interface SliderCell {
    id: number;
    block: Block;
    x: number;
}

export interface SliderRow {
    id: number;
    offset: number;
    velocity: number;
    cells: SliderCell[];
}

export interface Landing {
    remaining: number;
    dx: number;
}

export const SLIDE_SPEED = 0.5;
export const DROP_TIME = 70;

const CONNECT_OVERLAP = 0.4;
const SNAP_TOLERANCE = 0.02;
const MAX_STEP = 50;
const FALL_SOUND_GAP = 250;

function mod(value: number, base: number): number {
    return ((value % base) + base) % base;
}

export class Slider extends Game {
    public rows: SliderRow[];
    public landing: Map<number, Landing>;
    private rowOf: Map<number, SliderRow>;
    private pointer: [number, number] | null;
    private nextId: number;
    private sinceFallSound: number;

    constructor(mode: ModeDefinition, soundManager: SoundManager) {
        super(mode, soundManager);
        this.rows = [];
        this.landing = new Map();
        this.rowOf = new Map();
        this.nextId = 0;
        this.pointer = null;
        this.sinceFallSound = FALL_SOUND_GAP;
        this.resetBoard();
    }

    private createRow(): SliderRow {
        return {
            id: this.nextId++,
            offset: 0,
            velocity: Math.random() < 0.5 ? -SLIDE_SPEED : SLIDE_SPEED,
            cells: [],
        };
    }

    public absolute(cell: SliderCell, row: SliderRow): number {
        return mod(row.offset + cell.x, this.width);
    }

    private circularDistance(a: number, b: number): number {
        const d = mod(b - a, this.width);
        return Math.min(d, this.width - d);
    }

    private locate(key: number): { row: SliderRow; y: number; cell: SliderCell; x: number } | undefined {
        const row = this.rowOf.get(key);
        const cell = row?.cells.find((c) => c.id == key);
        if (!row || !cell) return undefined;
        return { row, y: this.rows.indexOf(row), cell, x: this.absolute(cell, row) };
    }

    public blockAt(key: number): Block | undefined {
        return this.locate(key)?.cell.block;
    }

    public positionOf(key: number): [number, number] {
        const { x, y } = this.locate(key)!;
        return [x > this.width - 0.5 ? x - this.width : x, y];
    }

    public keys(): number[] {
        return [...this.rowOf.keys()];
    }

    private cellsNear(y: number, x: number, test: (distance: number) => boolean): number[] {
        const row = this.rows[y];
        if (!row) return [];
        return row.cells
            .filter((c) => test(this.circularDistance(x, this.absolute(c, row))))
            .map((c) => c.id);
    }

    protected neighbors(key: number): number[] {
        const { y, x } = this.locate(key)!;
        const stacked = (d: number) => 1 - d >= CONNECT_OVERLAP;
        return [
            ...this.cellsNear(y, x, (d) => d > 0 && d - 1 < CONNECT_OVERLAP),
            ...this.cellsNear(y - 1, x, stacked),
            ...this.cellsNear(y + 1, x, stacked),
        ];
    }

    protected rowKeys(key: number): number[] {
        return this.rowOf.get(key)!.cells.map((c) => c.id);
    }

    protected columnKeys(key: number): number[] {
        const { x } = this.locate(key)!;
        return this.rows.flatMap((_, y) => this.cellsNear(y, x, (d) => 1 - d >= CONNECT_OVERLAP));
    }

    protected distance(a: number, b: number): number {
        const first = this.locate(a)!;
        const second = this.locate(b)!;
        return Math.hypot(this.circularDistance(first.x, second.x), first.y - second.y);
    }

    protected removeCells(keys: number[]): void {
        for (const key of keys) {
            const row = this.rowOf.get(key);
            if (!row) continue;
            row.cells = row.cells.filter((c) => c.id != key);
            this.rowOf.delete(key);
            this.landing.delete(key);
        }
    }

    protected settle(): void {
        this.scrambleOffset.clear();
    }

    protected scramble(): void {
        const slots = this.rows.flatMap((row, y) => row.cells.map((cell) => ({ cell, y, x: this.absolute(cell, row) })));
        const blocks = slots.map((slot) => slot.cell.block);
        const order = shuffle(slots.map((_, k) => k));

        slots.forEach((slot, i) => {
            const origin = slots[order[i]];
            slot.cell.block = blocks[order[i]];
            const dx = mod(origin.x - slot.x + this.width / 2, this.width) - this.width / 2;
            this.scrambleOffset.set(slot.cell.id, [dx, origin.y - slot.y]);
        });
    }

    protected resetBoard(): void {
        this.rows = Array.from({ length: this.height }, () => this.createRow());
        this.rowOf.clear();
        this.landing.clear();
    }

    protected topRowOccupied(): boolean {
        return this.rows[this.height - 1].cells.length > 0;
    }

    protected insertRow(blocks: Block[]): void {
        const row = this.createRow();
        const bottom = this.rows[0];
        if (bottom.cells.length > 0 && bottom.velocity == row.velocity) row.offset = bottom.offset;
        row.cells = blocks.map((block, x) => ({ id: this.nextId++, block, x }));
        row.cells.forEach((cell) => this.rowOf.set(cell.id, row));
        this.rows.pop();
        this.rows.unshift(row);
    }

    public tick(elapsed: number): void {
        if (!this.running) return;
        const ms = Math.min(elapsed, MAX_STEP);

        for (const row of this.rows) {
            row.offset = mod(row.offset + row.velocity * ms / 1000, this.width);
        }
        for (const [key, landing] of this.landing) {
            landing.remaining -= ms;
            if (landing.remaining <= 0) this.landing.delete(key);
        }

        this.sinceFallSound += ms;
        const dropped = this.dropCells();
        if (dropped && this.sinceFallSound >= FALL_SOUND_GAP) {
            this.soundManager.playSound(this.soundManager.block_fall);
            this.sinceFallSound = 0;
        }

        if (this.hoverPointer() || dropped) this.didUpdate();
    }

    public cellAt(x: number, y: number): number | null {
        const row = this.rows[Math.floor(y)];
        const cell = row?.cells.find((c) => mod(x - this.absolute(c, row), this.width) < 1);
        return cell ? cell.id : null;
    }

    public pointAt(point: [number, number] | null): void {
        this.pointer = point;
    }

    public clickAt(point: [number, number] | null): void {
        this.pointer = point;
        const key = point ? this.cellAt(...point) : null;
        if (key == null) return;
        if (key !== this.hoverKey) this.hover(key);
        this.clear(key);
    }

    private hoverPointer(): boolean {
        const key = this.pointer ? this.cellAt(...this.pointer) : null;
        if (key === this.hoverKey) return this.refreshHover();
        this.hoverKey = key;
        if (key == null) this.cache.clear();
        else this.createCache(key);
        return true;
    }

    private slotTaken(row: SliderRow, slot: number): boolean {
        return row.cells.some((c) => mod(Math.round(c.x), this.width) == slot);
    }

    private dropTarget(cell: SliderCell, row: SliderRow, below: SliderRow): { slot: number; dx: number } | null {
        const relative = mod(this.absolute(cell, row) - below.offset, this.width);
        const slot = mod(Math.round(relative), this.width);
        const dx = mod(relative - slot + this.width / 2, this.width) - this.width / 2;
        if (this.slotTaken(below, slot)) return null;

        const closingSpeed = (row.velocity - below.velocity) / 1000;
        const arriving = dx * closingSpeed <= 0 && Math.abs(dx) <= Math.abs(closingSpeed) * DROP_TIME + SNAP_TOLERANCE;
        const clear = Math.abs(dx) <= SNAP_TOLERANCE || !this.slotTaken(below, mod(slot + Math.sign(dx), this.width));
        if (!arriving && !clear) return null;
        return { slot, dx };
    }

    private dropCells(): boolean {
        let dropped = false;
        for (let y = 1; y < this.height; y++) {
            const row = this.rows[y];
            const below = this.rows[y - 1];
            for (const cell of [...row.cells]) {
                if (this.landing.has(cell.id)) continue;
                const target = this.dropTarget(cell, row, below);
                if (!target) continue;

                row.cells = row.cells.filter((c) => c != cell);
                cell.x = target.slot;
                below.cells.push(cell);
                this.rowOf.set(cell.id, below);
                this.landing.set(cell.id, { remaining: DROP_TIME, dx: target.dx });
                this.scrambleOffset.delete(cell.id);
                dropped = true;
            }
        }
        return dropped;
    }
}
