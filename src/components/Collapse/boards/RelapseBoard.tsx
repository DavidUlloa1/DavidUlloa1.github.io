import React from 'react';

import { Relapse, RelapseCell } from '../game/Relapse';
import { FALL_SPEED, GRAVITY_FALL_SPEED, calculateSlideDelay, generateBlockAnimation, generateColumnAnimation, generateScrambleAnimation } from '../utils/animationUtils';
import { useCellInteractions } from '../hooks/useCellInteractions';
import BlockTile from '../BlockTile';
import Queue from '../Queue';

const RelapseBoard = (props: { game: Relapse }) => {
    const { game } = props;
    const maxFall = Math.max(0, ...Array.from(game.motion.values(), (motion) => Math.abs(motion.fall)));
    const fallSpeed = game.inverted ? GRAVITY_FALL_SPEED : FALL_SPEED;
    const slideDelay = calculateSlideDelay(maxFall, fallSpeed);

    return (
        <div className='absolute inset-0'>
            {game.columns.flatMap((_, x) => Array.from({ length: game.height }, (_, y) => {
                const cell = game.cellAt(x, y);
                return cell ? (
                    <RelapseCellView key={`${game.animationId}-${cell.id}`} game={game} cell={cell} pos={[x, y]} fallSpeed={fallSpeed} slideDelay={slideDelay} />
                ) : null;
            }))}
        </div>
    );
}

const RelapseCellView = (props: { game: Relapse; cell: RelapseCell; pos: [number, number]; fallSpeed: number; slideDelay: number }) => {
    const { game, cell, pos } = props;
    const key = game.index(pos);
    const { goClear, setCache, deleteCache, checkChange } = useCellInteractions(game, key);

    const motion = game.motion.get(cell.id);
    const scramble = game.scrambleOffset.get(cell.id);
    const inner = scramble ? generateScrambleAnimation(scramble) : generateBlockAnimation(motion?.fall ?? 0, props.fallSpeed);

    const outer = {
        left: `calc(100% * ${pos[0]} / ${game.width})`,
        right: `calc(100% * ${game.width - pos[0] - 1} / ${game.width})`,
        bottom: `calc(100% * ${pos[1]} / ${game.height})`,
        top: `calc(100% * ${game.height - pos[1] - 1} / ${game.height})`,
        ...(motion?.slide ? generateColumnAnimation(motion.slide, props.slideDelay) : {}),
    } as React.CSSProperties;

    return (
        <div className='absolute' style={outer}>
            <div
                className='size-full p-[1px]'
                style={inner.style}
                onMouseEnter={setCache}
                onMouseMove={checkChange}
                onMouseLeave={deleteCache}
                onMouseDown={goClear}
            >
                <BlockTile block={cell.block} highlighted={game.isHighlighted(key)} />
            </div>
        </div>
    );
}

export const RelapseTopQueue = (props: { game: Relapse }) => {
    const { game } = props;
    return (
        <Queue
            game={game}
            period={game.period}
            queue={game.topQueueManager}
            onPush={() => game.pushTop()}
            initial={Math.floor(game.width / 2)}
            top
        />
    );
}

export default RelapseBoard;
