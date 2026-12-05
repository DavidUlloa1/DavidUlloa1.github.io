import React, { useContext, useState, useEffect } from 'react';

import { pausedIcon, mutedIcon } from './icons/gameIcons';
import { Grid } from './game/Grid';


const Controls = (props:{
        game: Grid;
        levelTimer: number;
    }
) => {
    const [level, setLevel] = useState<number>(1);
    const [muted, setMuted] = useState<boolean>(false);
    const [paused, setPaused] = useState<boolean>(props.game.paused);
    const [secsPassed, setSecsPassed] = useState<number>(0);

    const intervalRef = React.useRef<NodeJS.Timeout>();

    useEffect(() => {
        intervalRef.current = setInterval(() => {
            if (!props.game.paused && !props.game.gameOver) {
                if (secsPassed == props.levelTimer - 1) {
                    setLevel(++props.game.level);
                    props.game.period -= 24;
                }
                setSecsPassed((secsPassed + 1) % props.levelTimer);
            }
            else if (props.game.gameOver) {
                setSecsPassed(0);
            }
        }, 1000);

        return () => clearInterval(intervalRef.current);
    }, [secsPassed, level]);

    function muteToggle() {
        const newMuted = !muted;
        setMuted(newMuted);
        props.game.soundManager.muted = newMuted;
        if (!newMuted) {
            props.game.soundManager.playSound(props.game.soundManager.classic);
        }
        else {
            props.game.soundManager.classic[1].pause();
        }
    }

    function pausedToggle() {
        props.game.paused = !props.game.paused;
        if (props.game.paused) {
            props.game.soundManager.classic[1].pause();
        }
        props.game.didUpdate();
        setPaused(props.game.paused);
    }

    return (
        <div className='w-full h-[40px] flex font-bold text-center'>
            <div className=' h-full w-1/3 flex items-center justify-center'>Level: {props.game.level}</div>
            <div className='h-full flex w-1/3 justify-center'>
                <div className="h-full aspect-square flex justify-center items-center cursor-pointer" onClick={muteToggle}>{mutedIcon(props.game.soundManager.muted)}</div>
                <div id="pause" className="h-full aspect-square flex justify-center items-center cursor-pointer" onClick={pausedToggle}>{pausedIcon(props.game.paused)}</div>
            </div>
            <div className='h-full w-1/3 flex items-center justify-center'>{props.game.blocksTotal} blocks</div>
        </div>
    );
}

export default Controls;