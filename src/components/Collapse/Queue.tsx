import React, { useContext, useState, useEffect } from 'react';

import { flipMode } from '@/types/globals';
import { parseBlockColor, parseBlockType } from './utils/blockUtils';
import { Grid } from './game/Grid';

// let cx = classNames.bind(styles);

const Queue = (props:{
        game: Grid;
        period: number
    }
) => {
    const [visible, setVisible] = useState<number>(0);
    const intervalRef = React.useRef<NodeJS.Timeout>();

    useEffect(() => {
        intervalRef.current = setInterval(() => {
            if (!props.game.paused && !props.game.gameOver) {
                setVisible((visible + 1) % (props.game.width + 1));
                if (visible == props.game.width) {
                    if (props.game.pushQueue() == undefined) {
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
        if (props.game.pushQueue() == undefined) {
            props.game.soundManager.playSound(props.game.soundManager.next_line);
        }
        props.game.didUpdate();
        setVisible(0);
    }

    function preview() {
        const colStyle = {
            width: `calc(100% / ${props.game.width})`
        } as React.CSSProperties

        let emptyArr = Array.from({length: props.game.width}, (x, i) => i);
        return emptyArr.map((x:any, i:number) => {
            const block = props.game.queueManager.getBlock(i);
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
        <div className='h-auto w-full max-w-[600px] mt-4 flex outline outline-2 outline-gray-500 hover:outline-dv-orange hover:cursor-pointer' onClick={advance}>
            {preview()}
        </div>
    );
}

export default Queue;