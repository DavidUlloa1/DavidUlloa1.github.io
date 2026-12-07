import React, { useState, useEffect } from 'react';

import { parseBlockColor, parseBlockType } from './utils/blockUtils';
import { Game } from './game/Game';
import { QueueManager } from './game/QueueManager';


const Queue = (props:{
        game: Game;
        period: number;
        queue: QueueManager;
        onPush: () => boolean | undefined;
        top?: boolean;
        initial?: number;
    }
) => {
    const [visible, setVisible] = useState<number>(props.initial ?? 0);
    const intervalRef = React.useRef<NodeJS.Timeout>();

    useEffect(() => {
        intervalRef.current = setInterval(() => {
            if (!props.game.paused && !props.game.gameOver && !props.game.frozen) {
                setVisible((visible + 1) % (props.game.width + 1));
                if (visible == props.game.width) {
                    if (props.onPush() == undefined) {
                        props.game.soundManager.playSound(props.game.soundManager.next_line);
                    }
                    props.game.didUpdate();
                }
                else {
                    props.game.soundManager.playSound(props.game.soundManager.next_block);
                }
            }
        }, props.period);

        return () => clearInterval(intervalRef.current);
    }, [visible]);

    function advance() {
        if (props.onPush() == undefined) {
            props.game.soundManager.playSound(props.game.soundManager.next_line);
        }
        props.game.didUpdate();
        setVisible(0);
    }

    function preview() {
        const colStyle = {
            width: `calc(100% / ${props.game.width})`
        } as React.CSSProperties

        const emptyArr = Array.from({length: props.game.width}, (x, i) => i);
        return emptyArr.map((i) => {
            const block = props.queue.getBlock(i);
            const color = parseBlockColor(block);
            // const style = {
            //     backgroundColor: color != 'none' ?  `var(--${color})` : `var(--${flipMode(mode)}-entry)`
            // }
            return (
                <div className='aspect-square p-[1px]' style={colStyle} key={i}>
                    {i < visible ? (
                        <div className={`w-full aspect-square rounded-[4px] flex justify-center items-center ${color == 'none' ? 'bg-dark-quote dark:bg-light-quote' : color}`}>
                            {parseBlockType(block)}
                        </div>
                    ) : null}
                </div>
            )
        })
    }

    return (
        <div className={`h-auto w-full max-w-[600px] ${props.top ? 'mb-4' : 'mt-4'} flex outline outline-2 ${props.game.frozen ? 'outline-dv-teal' : 'outline-gray-500'} hover:outline-dv-orange hover:cursor-pointer`} onClick={advance}>
            {preview()}
        </div>
    );
}

export default Queue;