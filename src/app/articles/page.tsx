'use client'

import React, { Suspense, useState } from 'react';
import { notFound } from 'next/navigation';


import ArticleList from '@/components/ArticleList/ArticleList';
import { articleMetadata, articles, emptyArticleData, emojiWave } from '@/types/globals';
import { useSearchParams } from 'next/navigation';
import { Title, Subtitle1, Text } from '@/components/Article/ArticleHelper';
import ArticleBackdrop from '@/components/TagBackground/ArticleBackdrop';
import ArticleWindow from '@/components/TagBackground/ArticleWindow';
import { SwappingTagBackground } from '@/components/TagBackground/TagBackground';
import { isTestArticle, testArticleMetadata, LoremArticle } from '@/articles/test-articles';


const ArticlesContent = () => {
    const searchParams = useSearchParams();
    const idDefined = searchParams.has('id');
    const id = Number(searchParams.get('id'))
    
    if (idDefined && isTestArticle(id)) {
        const meta = testArticleMetadata.find((m) => m.id === id)!;
        return (
            <>
                <ArticleBackdrop metadata={meta} test />
                <ArticleWindow><LoremArticle data={meta} /></ArticleWindow>
            </>
        );
    }

    const data = articles[id-1];
    if (idDefined && data == undefined) {
        notFound();
    }
    
    if (idDefined) {
        const meta = articleMetadata[id-1];
        return (
            <>
                {/* drafts (inactive articles) get the background picker too */}
                <ArticleBackdrop metadata={meta} test={!meta.active} />
                <ArticleWindow>{articles[id-1]({ data: meta })}</ArticleWindow>
            </>
        );
    }
    else {
        return <BlogIndex />;
    }
}

// Blog landing page: hovering (or tabbing to) an article swipes in that
// article's tag scene, so readers get a preview of its look.
const BlogIndex = () => {
    const metadata = emptyArticleData('Japan & Anime');
    const [hovered, setHovered] = useState<Category | null>(null);

    return (
        <>
            <SwappingTagBackground category={hovered} />
            <ArticleWindow>
                <div className='w-full max-w-3xl h-auto flex flex-col flex-nowrap p-4 gap-4'>
                    <Title metadata={metadata}>Blog</Title>
                    <Text>
                        Welcome to my blog! Here I try to have thoughtful discussions (rants) about all the things that I'm passionate about or that are happening in the world around me.<br></br><br></br>
                        Hopefully you find it at least somewhat amusing or thought-provoking.

                        The goal is to write one blog post a month, but you can be the judge of how well I stick to that timeline. <span className='cursor-pointer' onMouseDown={() => emojiWave('✍️')}>✍️</span>
                    </Text>
                    <Subtitle1 metadata={metadata}>All Articles</Subtitle1>
                    <ArticleList onHover={setHovered} />
                </div>
            </ArticleWindow>
        </>
    );
}

const Home = () => {
    return (
        <Suspense fallback={null}>
            <ArticlesContent />
        </Suspense>
    );
}

export default Home;