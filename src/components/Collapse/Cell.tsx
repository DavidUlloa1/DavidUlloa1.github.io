import React, { useContext } from 'react';

import { flipMode } from '@/types/globals';
import { parseBlockColor, Block, parseBlockType, BlockType } from './CollapseData';

import styles from './styles/Cell.module.css';
import fireworkStyles from './styles/FireworkCell.module.css'
import classNames from 'classnames/bind';

import { ModeContext } from '@/types/globals';

let cx = classNames.bind(styles);

const Cell = (props:{
        pos: [number, number];
        block: Block;
        game: any;
        sparkle?: Block;
    }
) => {
    const mode = useContext(ModeContext);
    const color = parseBlockColor(props.block);

    const style = {
        backgroundColor: color != 'none' ?  `var(--${color})` : `var(--${flipMode(mode)}-entry)`
    }

    let sparkleColor;
    if (props.sparkle) sparkleColor = parseBlockColor(props.sparkle);
    const sparkles = {
        // background: ""
        // background: "radial-gradient(circle, #ff0 0.2vmin, #0000 0) 50% 00%, radial-gradient(circle, #ff0 0.3vmin, #0000 0) 00% 50%, radial-gradient(circle, #ff0 0.5vmin, #0000 0) 50% 99%, radial-gradient(circle, #ff0 0.2vmin, #0000 0) 99% 50%, radial-gradient(circle, #ff0 0.3vmin, #0000 0) 80% 90%, radial-gradient(circle, #ff0 0.5vmin, #0000 0) 95% 90%, radial-gradient(circle, #ff0 0.5vmin, #0000 0) 10% 60%, radial-gradient(circle, #ff0 0.2vmin, #0000 0) 31% 80%, radial-gradient(circle, #ff0 0.3vmin, #0000 0) 80% 10%, radial-gradient(circle, #ff0 0.2vmin, #0000 0) 90% 23%, radial-gradient(circle, #ff0 0.3vmin, #0000 0) 45% 20%, radial-gradient(circle, #ff0 0.5vmin, #0000 0) 13% 24%"
    }

    function setCache() {
        if (!props.game.cache.has(props.game.index(props.pos)) || props.game.cacheHead != props.block) {
            props.game.createCache(props.pos[0], props.pos[1]);
            props.game.didUpdate();
        }
    }

    function deleteCache() {
        props.game.cache.clear();
        props.game.didUpdate();
    }

    function checkChange() {
        if (props.game.cache.size == 0) {
            setCache();
        }
    }

    function goClear() {
        if (props.game.cache.has(props.game.index(props.pos))) {
            props.game.clear(props.pos[0], props.pos[1]);
        }
    }

    let classes = cx({
        'visible': true,
        'highlight': props.game.cache.has(props.game.index(props.pos)) && !(props.block.type == BlockType.BLOCK && props.game.cache.size < 3)
    })

    let containerClasses = cx({
        'container': true,
        // 'point': props.game.cache.has(props.game.index(props.pos)) && !(props.block.type == BlockType.BLOCK && props.game.cache.size < 3)
    })

    return (
        <div className={containerClasses} onMouseEnter={setCache} onMouseMove={checkChange} onMouseLeave={deleteCache} onMouseDown={goClear}>
            <div className={classes} style={style}>
                {/* <style dangerouslySetInnerHTML={{__html: `#firework, #firework:before, #firework:after {background: radial-gradient(circle, #ff0 0.2vmin, #0000 0) 50% 00%, radial-gradient(circle, #ff0 0.3vmin, #0000 0) 00% 50%, radial-gradient(circle, #ff0 0.5vmin, #0000 0) 50% 99%, radial-gradient(circle, #ff0 0.2vmin, #0000 0) 99% 50%, radial-gradient(circle, #ff0 0.3vmin, #0000 0) 80% 90%, radial-gradient(circle, #ff0 0.5vmin, #0000 0) 95% 90%, radial-gradient(circle, #ff0 0.5vmin, #0000 0) 10% 60%, radial-gradient(circle, #ff0 0.2vmin, #0000 0) 31% 80%, radial-gradient(circle, #ff0 0.3vmin, #0000 0) 80% 10%, radial-gradient(circle, #ff0 0.2vmin, #0000 0) 90% 23%, radial-gradient(circle, #ff0 0.3vmin, #0000 0) 45% 20%, radial-gradient(circle, #ff0 0.5vmin, #0000 0) 13% 24%;}`}}></style> */}
                {props.sparkle ? <div id="firework" style={sparkles} className={fireworkStyles.firework}></div> : null}
                {parseBlockType(props.block)}
            </div>
        </div>
    );
}

export default Cell;