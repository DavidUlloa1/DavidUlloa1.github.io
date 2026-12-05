import React from 'react';

// Template for new articles: all helpers are imported up front so they're ready to use.
/* eslint-disable @typescript-eslint/no-unused-vars */

import { Article, Title, Subtitle1, Subtitle2, Text, Img, Multi, Quote, Gap, Empty } from '@/components/Article/ArticleHelper';

const Article0 = (props:{
        data: ArticleMetadata
    }
) => {
    return (
        <Article>
            <Title metadata={props.data} first={true}>Title</Title>
        </Article>
    );
}

export default Article0;
