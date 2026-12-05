import React from 'react';

import { parseTagColor } from '@/types/globals';
import { StaticImageData } from 'next/image';

const applyBorder = (color: DavidColor) => {
    switch(color) {
        case 'gold': return 'border-dv-gold'
        case 'yellow': return 'border-dv-yellow'
        case 'pink': return 'border-dv-pink'
        case 'light-blue': return 'border-dv-light-blue'
        case 'orange': return 'border-dv-orange'
        case 'green': return 'border-dv-green'
        case 'purple': return 'border-dv-purple'
        case 'red': return 'border-dv-red'
        case 'silver': return 'border-dv-silver'
        case 'blue': return 'border-dv-blue'
        case 'sand': return 'border-dv-sand'
        case 'none': return 'border-black dark:border-white'
    }
}

export const Article = (props:{children?: React.ReactNode}) => {
    return (
        <div className='w-full max-w-3xl h-auto flex flex-col flex-nowrap p-4 gap-4 mb-16'>
            {props.children}
        </div>
    )
}

export const Title = (props:{metadata: ArticleMetadata, first?:boolean, children?: React.ReactNode}) => {
    return (
        <h1 className={`text-[1.8em] leading-[1.3em] border-l-[36px] pl-4 -ml-8 mt-2 font-bold ${applyBorder(parseTagColor(props.metadata.tags[0]))}`}>{props.children}</h1>
    )
}

export const Subtitle1 = (props:{metadata: ArticleMetadata, children?: React.ReactNode}) => {
    return (
        <h2 className={`leading-[1.3em] font-bold text-[1.57em] mt-8 border-b-2 w-auto ${applyBorder(parseTagColor(props.metadata.tags[0]))}`}>{props.children}</h2>
    )
}

export const Subtitle2 = (props:{children?: React.ReactNode}) => {
    return (
        <h3 className='leading-[1.3em] text-[1.33em] mt-2 -mb-2 font-bold'><i>{props.children}</i></h3>
    )
}

export const Text = (props:{children?: React.ReactNode}) => {
    return (
        <p className="text-light-text-2 dark:text-dark-text-2 w-full text-[1.1em] leading-[1.65em]">{props.children}</p>
    )
}

export const Items = (props:{children?: React.ReactNode}) => {
    function wrapper() {
        if (Array.isArray(props.children)) {
            return props.children.map((x: React.ReactNode, i: number) => {
                if (React.isValidElement(x) && x.type === Items) return <React.Fragment key={i}>{x}</React.Fragment>
                else {
                    return (
                        <li key={i} className='leading-6 text-light-text-2 dark:text-dark-text-2'>{x}</li>
                    )
                }
            })
        }
        return <li className='text-light-text-2 dark:text-dark-text-2'>{props.children}</li>
    }
    return (
        <ul className={`block list-disc mx-0 pl-10 w-full`}>
            {wrapper()}
        </ul>
    )
}

export const Img = (props: {img: StaticImageData, doPadding?:boolean}) => {
    return (
        <div className={`${props.doPadding ? 'w-full h-auto flex justify-center items-center p-2' : ''}`}>
            <img src={props.img.src} className='object-contain max-w-full max-h-full w-auto h-auto' />
        </div>
    )
}

export const Multi = (props: {pattern?: number[], forceHorizontal?: boolean, children: React.ReactNode[]}) => {
    const pattern = props.pattern ? props.pattern : new Array(props.children.length).fill(props.children.length);
    function wrapper(children: React.ReactNode[]) {
        return children.map((x, i) => {
            const style = {
                width: `calc(100% / ${props.children.length} * ${pattern[i]})`,
            } as React.CSSProperties

            return (
                <div key={i} className='p-2 flex flex-col flex-nowrap items-center gap-4 @lg:w-full' style={style}>
                    {x}
                </div>
            )
        })
    }
    return (
        <div className='h-auto w-full contain-inline-size @container'>
            <div className='h-full w-full flex flex-col justify-center items-center gap-2 @lg:flex-row @container'>
                {wrapper(props.children)}
            </div>
        </div>
    )
}

export const Quote = (props:{removeStyle?: boolean, children?: React.ReactNode}) => {
    return (
        <div className={`w-full h-auto flex items-center p-2 text-light-text-main dark:text-dark-text-main`}>
            <div className="bg-light-quote dark:bg-dark-quote p-4 rounded-2xl text-[1.1em] leading-[1.65em]">
                {props.removeStyle ? props.children : <i>"{props.children}"</i>}
            </div>
        </div>
    )
}

export const Gap = () => {
    return (
        <div className='w-full h-4'></div>
    )
}

export const Empty = (props:{children?: React.ReactNode}) => {
    return (
        <div className='w-full h-auto flex justify-center items-center p-2'>
            {props.children}
        </div>
    )
}