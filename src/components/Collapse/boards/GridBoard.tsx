import React from 'react';

import { Grid } from '../game/Grid';
import Cell from '../Cell';
import { generateColumnAnimation, calculateSlideDelay } from '../utils/animationUtils';

const GridBoard = (props: { game: Grid }) => {
    const grid = props.game;
    const maxFallHeight = grid.fallDuration.reduce((max, column) => Math.max(max, ...column), 0);
    const slideDelay = calculateSlideDelay(maxFallHeight);

    return (
        <>
            {Array.from({ length: grid.width }, (_, i) => {
                const colStyle = {
                    width: `calc(100% / ${grid.width})`,
                    ...generateColumnAnimation(grid.slideDuration[i] || 0, slideDelay),
                } as React.CSSProperties;

                return (
                    <div key={`${grid.animationId}-${i}`} className="h-full flex flex-col-reverse items-center" style={colStyle}>
                        {Array.from({ length: grid.height }, (_, j) => {
                            const block = grid.get(i, j);
                            return block != 0 ? <Cell key={j} block={block} pos={[i, j]} game={grid}/> : null;
                        })}
                    </div>
                );
            })}
        </>
    );
}

export default GridBoard;
