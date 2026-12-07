import React from 'react';

import { parseBlockColor, parseBlockType } from './utils/blockUtils';
import { Block } from './types/game.types';

const BlockTile = (props: {
        block: Block;
        highlighted: boolean;
    }
) => {
    const color = parseBlockColor(props.block);
    return (
        <div className={`size-full rounded-[4px] flex items-center justify-center shadow-xl dark:shadow-none text-black ${color == 'none' ? 'bg-dark-quote dark:bg-light-quote' : color} ${props.highlighted ? 'ring-2 ring-black dark:ring-white cursor-pointer' : ''}`}>
            {parseBlockType(props.block)}
        </div>
    );
}

export default BlockTile;
