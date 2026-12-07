import React from 'react';

import { parseBlockColor, parseBlockType } from './utils/blockUtils';
import { Game, PoppedCell } from './game/Game';

const FireworkCell = (props: {
        cell: PoppedCell;
        game: Game;
    }
) => {
    const { cell, game } = props;
    const color = parseBlockColor(cell.block);

    const position = {
        width: `calc(100% / ${game.width})`,
        left: `calc(100% * ${cell.pos[0]} / ${game.width})`,
        transform: `translateY(${-cell.pos[1] * 100}%)`,
    } as React.CSSProperties;

    const spin = {
        '--pop-rotate': `${cell.rotation}deg`,
    } as React.CSSProperties;

    return (
        <div className='absolute bottom-0 aspect-square p-[1px]' style={position}>
            <div
                className={`size-full rounded-[4px] flex items-center justify-center text-black ${cell.variant == 'blast' ? 'animate-blast' : 'animate-pop'} ${color == 'none' ? 'bg-dark-quote dark:bg-light-quote' : color}`}
                style={spin}
                onAnimationEnd={() => game.removePopped(cell.id)}
            >
                {parseBlockType(cell.block)}
            </div>
        </div>
    );
}

export default FireworkCell;
