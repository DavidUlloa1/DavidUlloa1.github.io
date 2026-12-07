import React from 'react';

import { Blocks } from '../constants/blocks';
import { annulusIcon, relapseIcon, sliderIcon } from '../icons/gameIcons';
import { Game } from './Game';
import { SoundManager } from './SoundManager';
import { LevelConfig, CLASSIC_UNLOCKS, RELAPSE_UNLOCKS, scalePeriod, stagedLevels, withoutBlocks } from './levels';
import { Grid } from './Grid';
import { Slider } from './Slider';
import { Relapse } from './Relapse';
import GridBoard from '../boards/GridBoard';
import SliderBoard from '../boards/SliderBoard';
import RelapseBoard, { RelapseTopQueue } from '../boards/RelapseBoard';

export interface ModeDefinition<G extends Game = Game> {
    name: string;
    icon: (className: string) => React.JSX.Element;
    levelDuration: number;
    level: (level: number) => LevelConfig;
    Game: new (mode: ModeDefinition, soundManager: SoundManager) => G;
    Board: React.ComponentType<{ game: G }>;
    TopBar?: React.ComponentType<{ game: G }>;
}

export interface ModeOption {
    name: string;
    locked: boolean;
    mode?: ModeDefinition;
}

function defineMode<G extends Game>(mode: ModeDefinition<G>): ModeDefinition {
    return mode as unknown as ModeDefinition;
}

export function createGame(mode: ModeDefinition, soundManager: SoundManager): Game {
    return new mode.Game(mode, soundManager);
}

export const CLASSIC = defineMode({
    name: 'Classic',
    icon: annulusIcon,
    levelDuration: 15,
    level: stagedLevels(CLASSIC_UNLOCKS),
    Game: Grid,
    Board: GridBoard,
});

export const SLIDER = defineMode({
    name: 'Slider',
    icon: sliderIcon,
    levelDuration: 15,
    level: stagedLevels(withoutBlocks(CLASSIC_UNLOCKS, [Blocks.RC_BOMB])),
    Game: Slider,
    Board: SliderBoard,
});

export const RELAPSE = defineMode({
    name: 'Relapse',
    icon: relapseIcon,
    levelDuration: 15,
    level: scalePeriod(stagedLevels(RELAPSE_UNLOCKS), 1.5),
    Game: Relapse,
    Board: RelapseBoard,
    TopBar: RelapseTopQueue,
});

export const MODE_OPTIONS: ModeOption[] = [
    { name: CLASSIC.name, locked: false, mode: CLASSIC },
    { name: SLIDER.name, locked: false, mode: SLIDER },
    { name: RELAPSE.name, locked: false, mode: RELAPSE },
    { name: '???', locked: true },
    { name: '???', locked: true },
];
