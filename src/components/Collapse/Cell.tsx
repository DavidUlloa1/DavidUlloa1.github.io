import React from 'react';

import { Block } from './types/game.types';
import { generateBlockAnimation, generateScrambleAnimation } from './utils/animationUtils';
import { useCellInteractions } from './hooks/useCellInteractions';
import { Grid } from './game/Grid';
import BlockTile from './BlockTile';

const Cell = (props:{
        pos: [number, number];
        block: Block;
        game: Grid;
    }
) => {
    const key = props.game.index(props.pos);
    const { goClear, setCache, deleteCache, checkChange } = useCellInteractions(props.game, key);

    const fallHeight = props.game.fallDuration[props.pos[0]]?.[props.pos[1]] || 0;
    const scramble = props.game.scrambleOffset.get(key);
    const animation = scramble ? generateScrambleAnimation(scramble) : generateBlockAnimation(fallHeight);

    return (
        <div 
            className={`w-full aspect-square p-[1px]`} 
            style={animation.style}
            onMouseEnter={setCache} 
            onMouseMove={checkChange} 
            onMouseLeave={deleteCache} 
            onMouseDown={goClear}
        >
            <BlockTile block={props.block} highlighted={props.game.isHighlighted(key)} />
        </div>
    );
}

export default Cell;
