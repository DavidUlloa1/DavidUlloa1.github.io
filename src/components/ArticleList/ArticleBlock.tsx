import React from 'react';

import Link from 'next/link'

import { parseTagColor } from '@/types/globals';

const dateOptions = { year: 'numeric' as yearType, month: 'long' as monthType, day: 'numeric' as dayType };

const applyBg = (color: DavidColor) => {
    switch(color) {
        case 'gold': return 'bg-dv-gold'
        case 'yellow': return 'bg-dv-yellow'
        case 'pink': return 'bg-dv-pink'
        case 'light-blue': return 'bg-dv-light-blue'
        case 'orange': return 'bg-dv-orange'
        case 'green': return 'bg-dv-green'
        case 'purple': return 'bg-dv-purple'
        case 'red': return 'bg-dv-red'
        case 'silver': return 'bg-dv-silver'
        case 'blue': return 'bg-dv-blue'
        case 'sand': return 'bg-dv-sand'
        case 'none': return 'bg-black dark:bg-white'
    }
}

const Tag = (props:{cat:Category}) => {
    const color = parseTagColor(props.cat);
    return <div className={`h-auto w-auto rounded-xl px-3 py-[1px] text-[13px] font-semibold ${applyBg(parseTagColor(props.cat))} ${color == 'none' ? 'text-white dark:text-black' : 'text-black'}`}>{props.cat}</div>
}

const ArticleBlock = (props:{
        metadata: ArticleMetadata,
        onHover?: (cat: Category) => void
    }
) => {
    const sizing = {
        width: `calc(100% - 16px)`
    }

    function displayTags() {
        return props.metadata.tags.map((x:Category, i:number) => {
            return <Tag key={i} cat={x} />
        })
    }

    return (
        <Link href={{
            pathname: '/articles',
            query: { id: JSON.stringify(props.metadata.id)}
        }}
            onMouseEnter={() => props.onHover?.(props.metadata.tags[0])}
            onFocus={() => props.onHover?.(props.metadata.tags[0])}
        >
        <div className='rounded-[10px] w-full flex overflow-hidden bg-light-quote dark:bg-dark-quote'>
            <div className='w-3 bg-light-text-main dark:bg-dark-text-main'></div>
            <div className='p-4' style={sizing}>
                <div className='flex flex-wrap gap-3 items-center'>
                    <h1 className='leading-[1.3em] text-2xl font-bold w-auto text-light-text-main dark:text-dark-text-main'>{props.metadata.headline}</h1>
                    {displayTags()}
                </div>
                <p className='text-[1em] mt-3 leading-[1.3em] text-light-text-2 dark:text-dark-text-2'>{props.metadata.blurb}</p>
                <p className='text-[13px] mt-3 leading-[1.3em] text-light-text-2 dark:text-dark-text-2'>{`${props.metadata.publishDate.toLocaleDateString('en-us', dateOptions)} · ${props.metadata.readTime} mins`}</p>
            </div>
        </div>
        </Link>
    );
}

export default ArticleBlock;