'use client'

import React, { useState, useEffect, createServerContext, useContext } from 'react';
import styles from './page.module.css'
// import { ModeContext } from '@/types/globals';

import Header from '@/components/Header/Header'
import NavButton from '@/components/Header/NavButton';
import Footer from '@/components/Footer';

const TrueLayout = (props:{
        children: any
    }
) =>  {
    const [mode, setMode] = useState<Mode>('dark');

    function setModeParam(mode: Mode) {
        setMode(mode);
    }

    return (
        <div className={`w-full h-full ${mode}`}>
            <div className='h-full min-h-screen w-full bg-light-bg text-light-text-main dark:bg-dark-bg dark:text-dark-text-main flex flex-col flex-nowrap items-center justify-between'>
                <div className='w-full max-w-screen-lg flex flex-col items-center'>
                    <Header text="thedavid" mode={mode} setMode={setModeParam}>
                        <NavButton a='/aboutme'>About Me</NavButton>
                        <NavButton a='/articles'>Blog</NavButton>
                        <NavButton a='/portfolio'>Portfolio</NavButton>
                        <NavButton a='/tutoring'>Tutoring</NavButton>
                    </Header>
                    <div className='w-full max-w-screen-md'>
                        {props.children}
                    </div>
                </div>
                <Footer text="David Ulloa | 2024" mode={mode} />
            </div>
        </div>
    )
}

export default TrueLayout;