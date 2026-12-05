'use client'

import React, { useContext } from 'react';

import { Title, Subtitle1, Subtitle2, Text, Img, Multi, Quote, Empty, Items } from '@/components/Article/ArticleHelper';

// import { ModeContext } from '@/types/globals';
import { parseTagColor, flipMode, emptyArticleData, emojiWave } from '@/types/globals';

import prof_photo from '@/../public/prof_photo.jpg'
import fresh_photo from '@/../public/fresh_photo.jpg'

const Home = () => {
    const data = emptyArticleData('Coding');

    return (
        <div className='w-full h-auto max-w-3xl flex flex-col flex-nowrap p-4 gap-4'>
            <Title metadata={data}>About Me</Title>
            <Multi>
                <>
                    <Quote removeStyle={true}>
                        Hi, my name is David Ulloa. I am a professional software developer, amateur human.<br></br><br></br>
                        I'm passionate about a lot of things--especially video games, movies, and math--and I'm hoping to break into the game development industry. <span className='cursor-pointer' onMouseDown={() => emojiWave('👾')}>👾</span>
                    </Quote>
                    <Subtitle2>Favorite Things</Subtitle2>
                    <Items>
                        <><b>Color: </b>Orange</>
                        <><b>Movie(s): </b>Interstellar + I am Legend</>
                        <><b>Video Game: </b>Overwatch</>
                        <><b>Anime: </b>Steins;Gate</>
                        <><b>Sport: </b>Rock climbing</>
                        <><b>Food: </b>Okonomiyaki (お好み焼き)</>
                    </Items>
                    <Text></Text>
                </>
                <Img img={prof_photo} />
            </Multi>
        </div>
    )
}

export default Home;