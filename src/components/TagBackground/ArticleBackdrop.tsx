'use client'

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import TagBackground from './TagBackground';
import { tagVariants, chosenVariant } from './variants';
import { testArticleFor } from '@/articles/test-articles';

const storageKey = (cat: Category) => `tagbg-choice:${cat}`;

/**
 * Background for an article page. On real articles it just shows the chosen
 * design for the first tag. On test articles it also shows a small picker so
 * the options can be compared in place; picks are remembered per tag in this
 * browser only and never affect real readers.
 */
const ArticleBackdrop = (props: { metadata: ArticleMetadata; test?: boolean }) => {
    const category = props.metadata.tags[0] ?? 'Misc';
    const searchParams = useSearchParams();
    const [variant, setVariant] = useState(chosenVariant[category] ?? 0);

    useEffect(() => {
        if (!props.test) return;
        const fromUrl = searchParams.get('bg');
        const fromStore = window.localStorage.getItem(storageKey(category));
        const pick = fromUrl ?? fromStore;
        if (pick != null && !Number.isNaN(Number(pick))) setVariant(Number(pick));
    }, [props.test, category, searchParams]);

    function choose(i: number) {
        setVariant(i);
        window.localStorage.setItem(storageKey(category), String(i));
    }

    return (
        <>
            <TagBackground category={category} variant={variant} />
            {props.test && <Picker category={category} variant={variant} onChoose={choose} />}
        </>
    );
};

const Picker = (props: { category: Category; variant: number; onChoose: (i: number) => void }) => {
    const options = tagVariants[props.category];
    const cats = Object.keys(tagVariants) as Category[];
    const at = cats.indexOf(props.category);
    const prev = testArticleFor(cats[(at - 1 + cats.length) % cats.length]);
    const next = testArticleFor(cats[(at + 1) % cats.length]);

    return (
        <div className='fixed bottom-4 right-4 z-20 w-64 rounded-xl p-3 text-sm shadow-lg bg-light-quote text-light-text-main dark:bg-dark-quote dark:text-dark-text-main'>
            <div className='flex items-center justify-between mb-2'>
                {prev && <Link className='px-2 opacity-70 hover:opacity-100' href={`/articles?id=${prev.id}`}>←</Link>}
                <span className='font-bold'>{props.category}</span>
                {next && <Link className='px-2 opacity-70 hover:opacity-100' href={`/articles?id=${next.id}`}>→</Link>}
            </div>
            <div className='flex flex-col gap-1'>
                {options.map((o, i) => (
                    <button
                        key={i}
                        onClick={() => props.onChoose(i)}
                        className={`text-left rounded-lg px-2 py-1 ${i === props.variant ? 'bg-light-text-main text-light-bg dark:bg-dark-text-main dark:text-dark-bg' : 'hover:bg-light-bg dark:hover:bg-dark-bg'}`}
                    >
                        <span className='font-semibold'>{i + 1}. {o.name}</span>
                    </button>
                ))}
            </div>
            <Link href='/tag-backgrounds' className='block mt-2 text-xs opacity-70 hover:opacity-100 underline'>See all options</Link>
        </div>
    );
};

export default ArticleBackdrop;
