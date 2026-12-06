'use client'

import React, { useEffect, useRef, useState } from 'react';

import { parseTagColor } from '@/types/globals';
import { paletteVars } from './palette';
import { tagVariants, chosenVariant, VB_W, VB_H } from './variants';

/**
 * The Black/White-style "splash" behind an article: two colored panes that
 * swipe in from opposite sides and sit in the bottom half of the screen.
 *
 * `fill` renders it inside its parent (for previews) instead of pinning it to
 * the viewport.
 */
const TagBackground = (props: {
    category: Category;
    variant?: number;
    fill?: boolean;
    animate?: boolean;
}) => {
    const options = tagVariants[props.category] ?? tagVariants['Misc'];
    const index = props.variant ?? chosenVariant[props.category] ?? 0;
    const v = options[Math.min(Math.max(index, 0), options.length - 1)];
    const animate = props.animate ?? true;
    const containerRef = useRef<HTMLDivElement>(null);
    useWindowEdges(containerRef, !props.fill);

    const position = props.fill
        ? 'absolute inset-0'
        : 'fixed inset-x-0 bottom-0 h-[50vh] -z-10';

    const svgProps = {
        className: 'absolute inset-0 w-full h-full',
        viewBox: `0 0 ${VB_W} ${VB_H}`,
        preserveAspectRatio: 'xMidYMax slice',
        'aria-hidden': true,
    } as const;

    // On article pages each layer also gets a black copy of its own shapes,
    // masked to a band along the article window's edges (see .tagbg-shade).
    // That's the window's "shadow": it can only darken colored shapes, never the
    // empty page around them.
    const shade = (art: React.ReactNode) =>
        props.fill ? null : <svg {...svgProps} className={`${svgProps.className} tagbg-shade`}>{art}</svg>;

    return (
        <div
            ref={containerRef}
            className={`tagbg pointer-events-none overflow-hidden select-none ${position}`}
            style={paletteVars(parseTagColor(props.category))}
            aria-hidden
        >
            {/* keys restart the swipe-in whenever the design changes */}
            <div key={`b-${props.category}-${index}`} className={`absolute inset-0 ${animate ? 'tagbg-in-back' : ''}`}>
                <svg {...svgProps}>{v.back}</svg>
                {shade(v.back)}
            </div>
            <div key={`f-${props.category}-${index}`} className={`absolute inset-0 ${animate ? 'tagbg-in-front' : ''}`}>
                <svg {...svgProps}>{v.front}</svg>
                {shade(v.front)}
            </div>
        </div>
    );
};

/**
 * Publishes the article window's on-screen edges as CSS variables on the scene
 * container (--win-l / --win-r in px from the left, --win-b in px from the
 * scene's top) so the shade masks line up with it while scrolling.
 */
function useWindowEdges(container: React.RefObject<HTMLDivElement>, enabled: boolean) {
    useEffect(() => {
        const el = container.current;
        if (!enabled || !el) return;

        let frame = 0;
        const update = () => {
            frame = 0;
            // looked up each time: client-side navigation can swap the element
            const target = document.querySelector<HTMLElement>('[data-article-window]');
            if (!target) { el.style.setProperty('--win-b', '-9999px'); return; }
            const r = target.getBoundingClientRect();
            const top = el.getBoundingClientRect().top;
            el.style.setProperty('--win-l', `${r.left}px`);
            el.style.setProperty('--win-r', `${r.right}px`);
            el.style.setProperty('--win-b', `${r.bottom - top}px`);
        };
        const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };

        update();
        const resize = new ResizeObserver(schedule); // images loading, font swaps
        resize.observe(document.body);
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        return () => {
            cancelAnimationFrame(frame);
            resize.disconnect();
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
        };
    }, [container, enabled]);
}

/**
 * Swaps between scenes the way the Black/White ending does: the next scene
 * swipes in over the current one, which is then dropped once covered. Pass
 * null before anything should show; afterwards the last scene stays up.
 */
export const SwappingTagBackground = (props: { category: Category | null }) => {
    const [stack, setStack] = useState<{ category: Category; key: number }[]>([]);
    const nextKey = useRef(0);

    useEffect(() => {
        const category = props.category;
        if (!category) return;
        const key = ++nextKey.current;
        // skip a repeat of the scene already on top (also absorbs React's
        // dev-mode double effect run)
        setStack((s) => s.at(-1)?.category === category ? s : [...s.slice(-1), { category, key }]);
        // the swipe takes ~0.7s; after that the scene underneath is fully covered
        const t = window.setTimeout(() => setStack((s) => s.filter((e) => e.key >= key)), 800);
        return () => window.clearTimeout(t);
    }, [props.category]);

    return (
        <>
            {stack.map((e) => (
                <TagBackground key={e.key} category={e.category} />
            ))}
        </>
    );
};

export default TagBackground;
