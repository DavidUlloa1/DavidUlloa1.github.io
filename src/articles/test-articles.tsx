import React from 'react';

import { Article, Title, Subtitle1, Subtitle2, Text, Items, Quote } from '@/components/Article/ArticleHelper';

// Lorem ipsum articles, one per tag, for trying out the tag backgrounds.
// They are not in article-metadata.json, so they never show up in the blog list.
// Open them from /tag-backgrounds or at /articles?id=901 through 911.

const testTags: Category[] = [
    'MIT', 'Urban Design', 'Video Games', 'Math & Science', 'Climate', 'Writing',
    'Movies', 'Japan & Anime', 'Education', 'Coding', 'Misc',
];

export const testArticleMetadata: ArticleMetadata[] = testTags.map((tag, i) => ({
    id: 901 + i,
    headline: `Lorem ipsum: ${tag}`,
    blurb: `A placeholder article for previewing the ${tag} background.`,
    publishDate: new Date(2026, 0, 1 + i),
    readTime: 3,
    tags: [tag],
    active: false,
}));

export const isTestArticle = (id: number) => testArticleMetadata.some((m) => m.id === id);
export const testArticleFor = (tag: Category) => testArticleMetadata.find((m) => m.tags[0] === tag);

export const LoremArticle = (props: { data: ArticleMetadata }) => {
    return (
        <Article>
            <Title metadata={props.data} first={true}>{props.data.headline}</Title>
            <Quote>
                Lorem ipsum dolor sit amet, consectetur adipiscing elit?
            </Quote>
            <Text>
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante
                venenatis dapibus posuere velit aliquet. Cras mattis consectetur purus sit amet
                fermentum. Nullam quis risus eget urna mollis ornare vel eu leo. Donec ullamcorper
                nulla non metus auctor fringilla. Vestibulum id ligula porta felis euismod semper.
            </Text>
            <Text>
                Maecenas faucibus mollis interdum. Aenean lacinia bibendum nulla sed consectetur.
                Curabitur blandit tempus porttitor. Etiam porta sem malesuada magna mollis euismod.
                Praesent commodo cursus magna, vel scelerisque nisl consectetur et. Sed posuere
                consectetur est at lobortis. <em>Fusce dapibus</em>, tellus ac cursus commodo, tortor
                mauris condimentum nibh, ut fermentum massa justo sit amet risus.
            </Text>
            <Subtitle2>Donec sed odio dui</Subtitle2>
            <Text>
                Nulla vitae elit libero, a pharetra augue. Morbi leo risus, porta ac consectetur ac,
                vestibulum at eros. Cum sociis natoque penatibus et magnis dis parturient montes,
                nascetur ridiculus mus. Vivamus sagittis lacus vel augue laoreet rutrum faucibus
                dolor auctor.
            </Text>
            <Items>
                {'Aenean eu leo quam pellentesque ornare sem lacinia quam'}
                {'Etiam porta sem malesuada magna mollis euismod'}
                {'Cras justo odio, dapibus ac facilisis in, egestas eget quam'}
            </Items>
            <Quote>
                Vestibulum id ligula porta felis euismod semper. Duis mollis, est non commodo luctus,
                nisi erat porttitor ligula.
            </Quote>
            <Text>
                Integer posuere erat a ante venenatis dapibus posuere velit aliquet. Donec id elit non
                mi porta gravida at eget metus. Sed posuere consectetur est at lobortis. Nullam id
                dolor id nibh ultricies vehicula ut id elit. Cras mattis consectetur purus sit amet
                fermentum. Morbi leo risus, porta ac consectetur ac, vestibulum at eros.
            </Text>
            <Subtitle1 metadata={props.data}>Etiam porta</Subtitle1>
            <Text>
                Donec sed odio dui. Curabitur blandit tempus porttitor. Maecenas sed diam eget risus
                varius blandit sit amet non magna. Aenean lacinia bibendum nulla sed consectetur.
                Vivamus sagittis lacus vel augue laoreet rutrum faucibus dolor auctor. Nulla vitae
                elit libero, a pharetra augue.
            </Text>
            <Text>
                Praesent commodo cursus magna, vel scelerisque nisl consectetur et. Duis mollis, est
                non commodo luctus, nisi erat porttitor ligula, eget lacinia odio sem nec elit.
                Fusce dapibus, tellus ac cursus commodo, tortor mauris condimentum nibh.
            </Text>
            <Text>
                Lorem ipsum dolor sit amet. Thanks for reading!
            </Text>
        </Article>
    );
};
