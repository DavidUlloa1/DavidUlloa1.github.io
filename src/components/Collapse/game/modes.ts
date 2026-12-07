import React from 'react';

import { Blocks } from '../constants/blocks';
import { annulusIcon, sliderIcon } from '../icons/gameIcons';
import { Game } from './Game';
import { SoundManager } from './SoundManager';
import { LevelConfig, CLASSIC_UNLOCKS, stagedLevels, withoutBlocks } from './levels';
import { Grid } from './Grid';
import { Slider } from './Slider';
import GridBoard from '../boards/GridBoard';
import SliderBoard from '../boards/SliderBoard';

export interface ModeDefinition<G extends Game = Game> {
    name: string;
    icon: (className: string) => React.JSX.Element;
    levelDuration: number;
    level: (level: number) => LevelConfig;
    Game: new (mode: ModeDefinition, soundManager: SoundManager) => G;
    Board: React.ComponentType<{ game: G }>;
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

export const MODE_OPTIONS: ModeOption[] = [
    { name: CLASSIC.name, locked: false, mode: CLASSIC },
    { name: SLIDER.name, locked: false, mode: SLIDER },
    { name: '???', locked: true },
    { name: '???', locked: true },
    { name: '???', locked: true },
];
