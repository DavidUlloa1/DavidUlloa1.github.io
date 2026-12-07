import React from 'react';

import { parseBlockColor, parseBlockType } from './utils/blockUtils';
import { Block } from './types/game.types';
import { generateBlockAnimation, generateScrambleAnimation } from './utils/animationUtils';
import { useCellInteractions } from './hooks/useCellInteractions';
import { Grid } from './game/Grid';

const Cell = (props:{
        pos: [number, number];
        block: Block;
        game: Grid;
    }
) => {
    const color = parseBlockColor(props.block);
    const { goClear, setCache, deleteCache, checkChange } = useCellInteractions(props.game, props.pos);

    const fallHeight = props.game.fallDuration.length > 0 && props.game.fallDuration[props.pos[0]] 
        ? props.game.fallDuration[props.pos[0]][props.pos[1]] || 0 
        : 0;
    
    const scramble = props.game.scrambleOffset.get(props.game.index(props.pos));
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
            <div className={`size-full rounded-[4px] flex items-center justify-center shadow-xl dark:shadow-none text-black ${color == 'none' ? 'bg-dark-quote dark:bg-light-quote' : color} ${props.game.validCache() && props.game.cache.has(props.game.index(props.pos)) ? 'ring-2 ring-black dark:ring-white cursor-pointer' : ''}`}>
                {parseBlockType(props.block)}
            </div>
        </div>
    );
}

export default Cell;