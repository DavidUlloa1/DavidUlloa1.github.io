import { Block, Color } from '../types/game.types';
import { Blocks, COLOR_BOMBS } from '../constants/blocks';

export interface SpecialPool {
    blocks: Block[];
    weight: number;
}

export interface LevelConfig {
    colors: Color[];
    period: number;
    specialRate: number;
    specials: SpecialPool[];
    blockerRate: number;
}

export interface Unlock {
    level: number;
    weight: number;
    blocks: Block[] | null;
}

const COLOR_ORDER = [Color.RED, Color.BLUE, Color.GREEN, Color.WHITE, Color.YELLOW, Color.PURPLE];

const MIN_SPECIAL_RATE = 2;
const MIN_PERIOD = 160;
const FINAL_PERIOD_STEP = 10;

const BLOCKER_START_LEVEL = 18;
const BLOCKER_BASE_RATE = 0.5;
const BLOCKER_RATE_STEP = 0.1;
const BLOCKER_MAX_RATE = 1.5;

const CLASSIC_STAGES = [
    { colors: 3, levels: 10, startPeriod: 500, endPeriod: 50, rushPeriod: 25, startRate: .5, endRate: .1 },
    { colors: 4, levels: 5, startPeriod: 560, endPeriod: 320, rushPeriod: 220, startRate: 1, endRate: .2 },
    { colors: 5, levels: 5, startPeriod: 520, endPeriod: 310, rushPeriod: 240, startRate: 4.5, endRate: 3 },
    { colors: 6, levels: 5, startPeriod: 480, endPeriod: 280, rushPeriod: null, startRate: 5, endRate: 3.5 },
];

export const CLASSIC_UNLOCKS: Unlock[] = [
    { level: 1, weight: 6, blocks: null },
    { level: 3, weight: 2, blocks: [Blocks.SUPER_BOMB] },
    { level: 6, weight: 2, blocks: [Blocks.ROW_BOMB] },
    { level: 8, weight: 1, blocks: [Blocks.HOURGLASS] },
    { level: 10, weight: 1, blocks: [Blocks.SCRAMBLER] },
    { level: 15, weight: 1, blocks: [Blocks.RC_BOMB] },
];

export const RELAPSE_UNLOCKS: Unlock[] = [
    ...CLASSIC_UNLOCKS,
    { level: 1, weight: 2, blocks: [Blocks.GRAVITY_BOMB] },
];

export function scalePeriod(levels: (level: number) => LevelConfig, factor: number): (level: number) => LevelConfig {
    return (level: number) => {
        const config = levels(level);
        return { ...config, period: Math.round(config.period * factor) };
    };
}

export function withoutBlocks(unlocks: Unlock[], excluded: Block[]): Unlock[] {
    return unlocks.filter((unlock) => !unlock.blocks?.some((block) => excluded.includes(block)));
}

function lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
}

export function stagedLevels(unlocks: Unlock[]): (level: number) => LevelConfig {
    return (level: number) => {
        let remaining = level - 1;
        let period = 0;
        let rate = 0;
        let colorCount = 0;
        let found = false;

        for (const stage of CLASSIC_STAGES) {
            if (remaining < stage.levels) {
                const rampLevels = stage.rushPeriod == null ? stage.levels : stage.levels - 1;
                const t = rampLevels > 1 ? Math.min(1, remaining / (rampLevels - 1)) : 0;
                period = remaining >= rampLevels && stage.rushPeriod != null
                    ? stage.rushPeriod
                    : lerp(stage.startPeriod, stage.endPeriod, t);
                rate = lerp(stage.startRate, stage.endRate, remaining / Math.max(1, stage.levels - 1));
                colorCount = stage.colors;
                found = true;
                break;
            }
            remaining -= stage.levels;
        }

        if (!found) {
            const last = CLASSIC_STAGES[CLASSIC_STAGES.length - 1];
            period = last.endPeriod - FINAL_PERIOD_STEP * (remaining + 1);
            rate = last.endRate;
            colorCount = last.colors;
        }

        const colors = COLOR_ORDER.slice(0, colorCount);
        const specials = unlocks
            .filter((unlock) => level >= unlock.level)
            .map((unlock) => ({
                weight: unlock.weight,
                blocks: unlock.blocks ?? colors.map((color) => COLOR_BOMBS[color]),
            }));

        const blockerRate = level < BLOCKER_START_LEVEL
            ? 0
            : Math.min(BLOCKER_MAX_RATE, BLOCKER_BASE_RATE + BLOCKER_RATE_STEP * (level - BLOCKER_START_LEVEL));

        return {
            colors,
            period: Math.max(MIN_PERIOD, Math.round(period)),
            specialRate: Math.max(MIN_SPECIAL_RATE, rate),
            specials,
            blockerRate,
        };
    };
}
