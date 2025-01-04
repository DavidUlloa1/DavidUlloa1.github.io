import React, { useContext } from 'react';

import { flipMode } from '@/types/globals';
import { parseBlockColor, Block, parseBlockType } from './CollapseData';

import styles from './styles/FireworkCell.module.css';
import classNames from 'classnames/bind';

import { ModeContext } from '@/types/globals';

let cx = classNames.bind(styles);

const FireworkCell = (props:{
        pos: [number, number];
        block: Block;
        game: any;
    }
) => {
    const mode = useContext(ModeContext);
    const color = parseBlockColor(props.block);

    const style = {
        // backgroundColor: color != 'none' ?  `var(--${color})` : `var(--${flipMode(mode)}-entry)`
        backgroundColor: '#ffffff'
    }

    return (
        <div className={styles.container}>
            <div className={styles.firework}>
            </div>
        </div>
    );
}

export default FireworkCell;