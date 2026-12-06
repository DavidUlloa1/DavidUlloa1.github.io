import React from 'react';
import * as math from 'mathjs';

import { Grid } from './Grid';
import Cell from '../Cell';
import FireworkCell from '../FireworkCell';
import BombExplosion from '../BombExplosion';
import { generateColumnAnimation, calculateSlideDelay } from '../utils/animationUtils';

export function renderGrid(grid: Grid): React.ReactNode {
    const maxFallHeight = grid.fallDuration.reduce((currentMax: number, column: number[]) => {
        const columnMax = column.length > 0 ? math.max(column) : 0;
        return math.max(currentMax, columnMax);
    }, 0);
    
    const slideDelay = calculateSlideDelay(maxFallHeight);
    
    const emptyArr = Array.from({length: grid.width}, (x, i) => i);
    const columns = emptyArr.map((i) => {
        const slideDistance = grid.slideDuration[i] || 0;
        
        const colStyle = {
            width: `calc(100% / ${grid.width})`,
            ...generateColumnAnimation(slideDistance, slideDelay),
        } as React.CSSProperties;

        return (
            <div key={`${grid.animationId}-${i}`} className="h-full flex flex-col-reverse items-center" style={colStyle}>
                {renderColumn(grid, i)}
            </div>
        )
    });

    return (
        <>
            {columns}
            {renderPopped(grid)}
        </>
    );
}

function renderPopped(grid: Grid): React.ReactNode {
    if (grid.popped.length === 0 && grid.explosions.length === 0) return null;
    return (
        <div className="absolute inset-0 pointer-events-none z-10">
            {grid.popped.map((cell) => (
                <FireworkCell key={cell.id} cell={cell} game={grid}/>
            ))}
            {grid.explosions.map((explosion) => (
                <BombExplosion key={explosion.id} explosion={explosion} game={grid}/>
            ))}
        </div>
    );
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

