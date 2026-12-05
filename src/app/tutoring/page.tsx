'use client'

import React, { useContext } from 'react';

import { Title } from '@/components/Article/ArticleHelper';

import { emptyArticleData, emojiWave } from '@/types/globals';

const Home = () => {
    const data = emptyArticleData('Climate');

    return (
        <div className='w-full max-w-3xl h-auto flex flex-col flex-nowrap p-4 gap-4 mb-16'>
            <Title metadata={data}>Tutoring</Title>
            <h1 className='pt-[20vh] text-center text-[2em] font-bold'>Under Construction <span className='cursor-pointer' onMouseDown={() => emojiWave('🛠️')}>🛠️</span></h1>
        </div>
    );
}

export default Home;