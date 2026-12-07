import React, { useState, useEffect } from 'react';
import useSound from 'use-sound'

import { Grid } from './game/Grid';
import { renderGrid } from './game/GridRenderer';
import Queue from './Queue';
import Controls from './Controls';
import Trophy from './Trophy';
import FreezeBar from './FreezeBar';

import classic from '@/../public/collapse/classic.mp3';
import block_fall from '@/../public/collapse/block_fall.ogg';
import hit_good from '@/../public/collapse/hit_good.ogg';
import hit_bad from '@/../public/collapse/hit_bad.ogg';
import blocks_near_top from '@/../public/collapse/blocks_near_top.ogg'
import trophy_earned from '@/../public/collapse/trophy_earned.ogg'
import next_block from '@/../public/collapse/next_block.ogg'
import next_line from '@/../public/collapse/next_line.ogg'
import bomb_explode from '@/../public/collapse/bomb_explode.ogg'
import row_bomb from '@/../public/collapse/row_bomb.ogg'
import coin_earned from '@/../public/collapse/coin_earned.ogg'
import switcher from '@/../public/collapse/switcher.ogg'
import you_lose from '@/../public/collapse/you_lose.ogg'
import { ensureKeyframes } from './utils/animationKeyframes';
import { MODE_OPTIONS, ModeDefinition } from './game/modes';
import ModeCard from './ModeCard';

const game = new Grid(12, 15, null);

const Collapse = () => {
    const [isMounted, setIsMounted] = useState<boolean>(false);
    const [active, setActive] = useState<boolean>(game.active);
    const [, setState] = useState<number>(0);
    const [showStartButton, setShowStartButton] = useState<boolean>(false);
    const [choosingMode, setChoosingMode] = useState<boolean>(false);
    const [gameOverStall, setGameOverStall] = useState<boolean>(false);
    const [showTrophy, setShowTrophy] = useState<boolean>(false);
    
    game.soundManager.classic = useSound(classic, {
        onend: () => {
            game.soundManager.classic?.[0]();
        }
    });
    game.soundManager.block_fall = useSound(block_fall);
    game.soundManager.hit_good = useSound(hit_good);
    game.soundManager.hit_bad = useSound(hit_bad);
    game.soundManager.blocks_near_top = useSound(blocks_near_top);
    game.soundManager.trophy_earned = useSound(trophy_earned);
    game.soundManager.next_block = useSound(next_block);
    game.soundManager.next_line = useSound(next_line);
    game.soundManager.bomb_explode = useSound(bomb_explode);
    game.soundManager.row_bomb = useSound(row_bomb);
    game.soundManager.coin_earned = useSound(coin_earned);
    game.soundManager.switcher = useSound(switcher);
    game.soundManager.you_lose = useSound(you_lose);

    useEffect(() => {
        setIsMounted(true);
        setTimeout(() => {
            setShowStartButton(true);
        }, 500);
        const commonFallHeights = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
        commonFallHeights.forEach(height => {
            const animationName = `blockFall_${height}`;
            ensureKeyframes(animationName, height);
        });
    }, []);

    if (!isMounted) {
        return null;
    }

    game.updateFunc = setState;
    game.active = active;
    game.showTrophyCallback = () => {
        setShowTrophy(true);
    };

    function startMode(mode: ModeDefinition) {
        game.start(mode);
        setActive(true);
    }

    function modeSelect() {
        return (
            <div className='flex flex-wrap justify-center gap-4 max-w-[720px] px-4 text-light-text-main dark:text-dark-text-main'>
                {MODE_OPTIONS.map((option, i) => (
                    <ModeCard key={i} option={option} onSelect={() => option.mode && startMode(option.mode)} />
                ))}
            </div>
        )
    }

    function unpause() {
        if (game.paused) {
            game.paused = false;
            game.soundManager.playSound(game.soundManager.classic);
            game.didUpdate();
        }
    }
    
    function reset() {
        if (gameOverStall) {
            setGameOverStall(false);
            game.reset();
        }
    }

    function screen() {
        if (game.paused) {
            return (
                <div className='absolute size-full flex justify-center items-center z-20'>
                    <div className='bg-black/80 w-3/4 aspect-square flex flex-col justify-center items-center text-dark-text-main pointer-events-auto cursor-pointer' onClick={unpause}>
                        <h1 className='font-bold text-4xl'>Paused</h1>
                        <p className='mt-3'>Click to resume</p>
                    </div>
                </div>
            )
        }
        else if (game.gameOver) {
            setTimeout(() => {
                setGameOverStall(true);
            }, 5000);
            return (
                <div className='absolute size-full flex justify-center items-center z-20'>
                    <div className={`bg-black/80 w-3/4 aspect-square flex flex-col justify-center items-center text-dark-text-main pointer-events-auto ${gameOverStall ? 'cursor-pointer' : ''}`} onClick={reset}>
                        <h1 className='font-bold text-4xl'>Game Over!</h1>
                        {gameOverStall ? <p className='mt-3'>Click to restart</p> : null}
                    </div>
                </div>
            )
        }
    }

    const pointerEvent = {
        pointerEvents: `${game.paused || game.gameOver ? "none" : "all"}`,
    } as React.CSSProperties;

    function arrival() {
        return (
            <div className='text-center pt-[20vh] flex flex-col items-center text-4xl font-bold'>
                <h1 className='mb-3'>Hello, internet traveler</h1>
                <p className='text-light-text-2 dark:text-dark-text-2 text-[16px] font-normal mb-12'>Welcome to my little corner of the internet.</p>
                {choosingMode ? modeSelect() : showStartButton ? (
                    <div className='w-[100px] h-[50px] rounded-lg text-center flex items-center justify-center cursor-pointer bg-light-quote dark:bg-dark-quote text-light-text-main dark:text-dark-text-main' onClick={() => setChoosingMode(true)}>
                        <h2 className='text-2xl'>Start</h2>
                    </div>
                ) : null}
            </div>
        )
    }

    const height = {
        height: 'calc(100svh - 160px)'
    } as React.CSSProperties;
    const aspect = {
        aspectRatio: '518 / 648'
    } as React.CSSProperties;

    function main() {
        return (
            <div className='w-full max-w-3xl flex flex-col-reverse items-center pointer-events-none' style={height}>
                <div className='w-full max-w-[550px] p-4 flex flex-col pointer-events-auto' style={pointerEvent}>
                    
                    <audio preload="auto"></audio>
                    <div className='border-t-[1px] border-t-gray-500 mb-2'></div>
                    <div className={`flex w-full h-full relative ${game.shake ? `${game.shakeAlternator ? 'animate-shake1' : 'animate-shake2'}` : ''}`} style={aspect}>
                        
                        {screen()}
                        {game.active ? renderGrid(game) : null}
                        <Trophy show={showTrophy} onAnimationEnd={() => setShowTrophy(false)} />
                        {game.active ? <FreezeBar game={game} /> : null}
                    </div>
                    <Queue game={game} period={game.period} />
                    <Controls game={game} levelTimer={game.mode.levelDuration} />
                </div>
            </div>
        )
    }


    return (
        <>{active ? main() : arrival()}</>
    );
}

export default Collapse;