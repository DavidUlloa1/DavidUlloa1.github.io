import React from 'react';

import Link from 'next/link'

import LightningButton from './LightningButton';

const Header = (props:{
        text: string,
        mode: Mode,
        setMode: (mode: Mode) => void,
        children?: React.ReactNode
    }
) => {
    return (
        <div className='w-full text-2xl text-light-text-main dark:text-dark-text-main font-semibold text-center flex justify-between items-center mb-8'>
            <div className='h-full w-auto text-2xl font-bold text-center flex items-center p-4'>
                <Link href={'/'}>{props.text}</Link>
                <LightningButton mode={props.mode} setMode={props.setMode} />
            </div>
            <div className={`w-1/2 flex justify-end`}>
                {props.children}
            </div>
        </div>
    );
}

export default Header;