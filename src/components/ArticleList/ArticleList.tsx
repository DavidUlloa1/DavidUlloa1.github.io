import React from 'react';

import { articleMetadata } from '@/types/globals';

import ArticleBlock from './ArticleBlock';

const ArticleList = (props:{
        id?: number,
        title?: string,
        maxCount?: number,
        onHover?: (cat: Category) => void
    }
) => {
    const text:string = props.title != undefined ? props.title : "";
    const cutoff:number = props.maxCount != undefined ? props.maxCount : 0;

    function rollout() {
        if (props.id != undefined) {
            return <ArticleBlock key={props.id} metadata={articleMetadata[props.id]} onHover={props.onHover} />
        }

        return articleMetadata.slice(-cutoff).reverse().map((x:ArticleMetadata, i:number) => {
            if (x.active) {
                return (
                    <ArticleBlock key={i} metadata={x} onHover={props.onHover} />
                )
            }
        })
    }

    return (
        <div className='w-full max-w-3xl h-auto flex flex-col flex-nowrap justify-center gap-y-4 p-4'>
            <h2 className='leading-[1.3em] text-[1.57em]'>{text}</h2>
            {rollout()}
        </div>
    );
}

export default ArticleList;