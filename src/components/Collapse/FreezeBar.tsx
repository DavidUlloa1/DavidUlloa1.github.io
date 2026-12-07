import React, { useState } from 'react';

import { FREEZE_DURATION, Game } from './game/Game';
import { useAnimationFrame } from './hooks/useAnimationFrame';

const FreezeBar = (props: { game: Game }) => {
    const [, setTick] = useState<number>(0);

    useAnimationFrame((elapsed, now) => {
        const game = props.game;
        if (game.freezeRemaining <= 0) return;
        if (game.running) {
            game.freezeRemaining = Math.max(0, game.freezeRemaining - elapsed);
            if (game.freezeRemaining == 0) game.didUpdate();
        }
        setTick(now);
    });

    const fraction = props.game.freezeRemaining / FREEZE_DURATION;

    return (
        <div className={`absolute top-0 -right-8 w-1.5 h-full rounded-full bg-gray-500/30 overflow-hidden flex flex-col justify-end pointer-events-none transition-opacity duration-300 ${fraction > 0 ? 'opacity-100' : 'opacity-0'}`}>
            <div className='w-full rounded-full bg-dv-teal' style={{ height: `${fraction * 100}%` }} />
        </div>
    );
}

export default FreezeBar;
