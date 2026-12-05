import React from 'react';
import * as math from 'mathjs';

import { Grid } from './Grid';
import Cell from '../Cell';
import { generateColumnAnimation, calculateSlideDelay } from '../utils/animationUtils';

export function renderGrid(grid: Grid): React.ReactNode {
    // Calculate the maximum fall height across all columns for delay calculation
    const maxFallHeight = grid.fallDuration.reduce((currentMax: number, column: number[]) => {
        const columnMax = column.length > 0 ? math.max(column) : 0;
        return math.max(currentMax, columnMax);
    }, 0);
    
    const slideDelay = calculateSlideDelay(maxFallHeight);
    
    const emptyArr = Array.from({length: grid.width}, (x, i) => i);
    return emptyArr.map((i) => {
        const slideDistance = grid.slideDuration[i] || 0;
        
        // Column slide animation starts after all blocks have finished falling
        const colStyle = {
            width: `calc(100% / ${grid.width})`,
            ...generateColumnAnimation(slideDistance, slideDelay),
        } as React.CSSProperties;

        return (
            // Keying by animationId remounts the column (and its cells) after each
            // clear so every fall/slide animation restarts together, in sync.
            <div key={`${grid.animationId}-${i}`} className="h-full flex flex-col-reverse items-center" style={colStyle}>
                {renderColumn(grid, i)}
            </div>
        )
    })
}

function renderColumn(grid: Grid, ind: number): React.ReactNode {
    const emptyArr = Array.from({length: grid.height}, (x, i) => i);
    return emptyArr.map((i) => {
        if (grid.grid.get([ind, i]) != 0) {
            return (
                <Cell key={i} block={grid.grid.get([ind, i])} pos={[ind, i]} game={grid}/>
            )
        }
    })
}

