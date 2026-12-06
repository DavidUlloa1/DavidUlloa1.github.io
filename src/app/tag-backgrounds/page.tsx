'use client'

import React from 'react';
import Link from 'next/link';

import { Title, Text } from '@/components/Article/ArticleHelper';
import TagBackground from '@/components/TagBackground/TagBackground';
import { tagVariants, chosenVariant } from '@/components/TagBackground/variants';
import { testArticleFor } from '@/articles/test-articles';
import { emptyArticleData } from '@/types/globals';

// Unlisted page for choosing a background per tag. Each card opens that tag's
// lorem ipsum article with the option preselected.

const TagBackgroundsPage = () => {
    const cats = Object.keys(tagVariants) as Category[];

    return (
        <div className='w-full max-w-3xl flex flex-col p-4 gap-4 mb-16'>
            <Title metadata={emptyArticleData('Misc')}>Tag backgrounds</Title>
            <Text>
                Three options per tag. Click one to open a lorem ipsum article with it applied;
                the picker in the corner of that article switches between options and the arrows
                step through the tags. Toggle light and dark mode with the lightning bolt to check both.
            </Text>
            {cats.map((cat) => {
                const article = testArticleFor(cat);
                return (
                    <section key={cat} className='mt-6'>
                        <h2 className='text-[1.33em] font-bold mb-3'>{cat}</h2>
                        <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
                            {tagVariants[cat].map((v, i) => (
                                <Link
                                    key={i}
                                    href={`/articles?id=${article?.id}&bg=${i}`}
                                    className='group rounded-xl overflow-hidden bg-light-quote dark:bg-dark-quote'
                                >
                                    <div className='relative h-40 overflow-hidden bg-light-bg dark:bg-dark-bg'>
                                        <TagBackground category={cat} variant={i} fill animate={false} />
                                        {/* mock of the article window crossing the scene */}
                                        <div className='absolute inset-y-0 left-[22%] right-[22%] top-3 rounded-t-lg bg-light-bg dark:bg-dark-bg shadow-[0_0_16px_4px_var(--light-bg)] dark:shadow-[0_0_16px_4px_var(--dark-bg)] p-3 flex flex-col gap-2'>
                                            {[90, 100, 80, 95, 60, 85].map((w, k) => (
                                                <div key={k} className='h-1.5 rounded-full opacity-40 bg-light-text-2 dark:bg-dark-text-2' style={{ width: `${w}%` }} />
                                            ))}
                                        </div>
                                    </div>
                                    <div className='p-3'>
                                        <div className='font-semibold group-hover:underline'>
                                            {i + 1}. {v.name}
                                            {chosenVariant[cat] === i && <span className='ml-2 text-xs font-normal opacity-70'>(current)</span>}
                                        </div>
                                        <div className='text-sm text-light-text-2 dark:text-dark-text-2'>{v.blurb}</div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                );
            })}
        </div>
    );
};

export default TagBackgroundsPage;
