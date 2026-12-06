import React from 'react';

/**
 * Solid panel the article text sits on, so the tag background can be as bright
 * as it likes without hurting legibility. It uses the page color, so in the top
 * half it blends in and only reads as a "window" where it crosses the scene.
 *
 * The Title's color tab is offset to start past the panel's left edge, so it
 * reads as a bookmark sticker stuck onto the page. Its offset and width are
 * CSS variables (--title-tab-left / --title-tab-w) so the panel can adjust them.
 *
 * `data-article-window` lets TagBackground find it and draw a matching shadow
 * inside the scene, so the shadow only ever falls on the colored background.
 *
 * `flow-root` keeps the Article's bottom margin inside the panel, and the
 * arbitrary variant trims it so the panel doesn't end in a big empty band.
 */
const ArticleWindow = (props: { children: React.ReactNode }) => {
    return (
        <div data-article-window className={[
            'flow-root mb-16 pb-6 rounded-2xl bg-light-bg dark:bg-dark-bg [&>div]:mb-0',
            // width: inset on phones, full column on tablets, wider than the column on desktop
            'mx-3 px-4 sm:mx-0 sm:px-12 lg:-mx-16 lg:px-20',
            // keep the Title's bookmark tab poking 24px past the window edge at the wider padding
            'lg:[--title-tab-left:-120px] lg:[--title-tab-w:104px]',
        ].join(' ')}>
            {props.children}
        </div>
    );
};

export default ArticleWindow;
