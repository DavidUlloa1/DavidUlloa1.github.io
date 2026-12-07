import React, { useState, useEffect } from 'react';

import { FREEZE_DURATION, Grid } from './game/Grid';

const FreezeBar = (props: { game: Grid }) => {
    const [, setTick] = useState<number>(0);

    useEffect(() => {
        let last = performance.now();
        let frame: number;
        const step = (now: number) => {
            const dt = now - last;
            last = now;
            if (props.game.freezeRemaining > 0) {
                if (!props.game.paused && !props.game.gameOver) {
                    props.game.freezeRemaining = Math.max(0, props.game.freezeRemaining - dt);
                    if (props.game.freezeRemaining == 0) props.game.didUpdate();
                }
                setTick(now);
            }
            frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
    }, [props.game]);

    const fraction = props.game.freezeRemaining / FREEZE_DURATION;

    return (
        <div className={`absolute top-0 -right-8 w-1.5 h-full rounded-full bg-gray-500/30 overflow-hidden flex flex-col justify-end pointer-events-none transition-opacity duration-300 ${fraction > 0 ? 'opacity-100' : 'opacity-0'}`}>
            <div className='w-full rounded-full bg-dv-teal' style={{ height: `${fraction * 100}%` }} />
        </div>
    );
}

export default FreezeBar;
