'use client'

import React, { useEffect, useState } from 'react';

import { parseTagColor } from '@/types/globals';
import { SwappingTagBackground } from './TagBackground';
import { tagVariants } from './variants';

// Every topic except the catch-all, in the order they appear in variants.tsx.
const LINEUP = (Object.keys(tagVariants) as Category[]).filter((c) => c !== 'Misc');
const HOLD_MS = 3200;

const swatch: Record<DavidColor, string> = {
    'gold': 'bg-dv-gold', 'yellow': 'bg-dv-yellow', 'pink': 'bg-dv-pink', 'light-blue': 'bg-dv-light-blue',
    'orange': 'bg-dv-orange', 'green': 'bg-dv-green', 'purple': 'bg-dv-purple', 'red': 'bg-dv-red',
    'silver': 'bg-dv-silver', 'blue': 'bg-dv-blue', 'sand': 'bg-dv-sand', 'none': 'bg-black dark:bg-white',
};

/**
 * The Black/White credits "party lineup": cycles through every topic's scene,
 * one swipe-in at a time, with the topic's name in the corner. Pauses while the
 * tab is hidden, and holds on the first scene for people who prefer reduced
 * motion.
 */
const TagLineup = () => {
    const [i, setI] = useState(0);

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const tick = () => { if (!document.hidden) setI((n) => (n + 1) % LINEUP.length); };
        const id = window.setInterval(tick, HOLD_MS);
        return () => window.clearInterval(id);
    }, []);

    const category = LINEUP[i];

    return (
        <>
            <SwappingTagBackground category={category} />
            <div
                key={category}
                className='tagbg-label fixed bottom-6 right-6 z-10 flex items-center gap-2 rounded-full pl-2 pr-4 py-1.5 text-sm font-semibold bg-light-bg text-light-text-main dark:bg-dark-bg dark:text-dark-text-main'
                aria-live='polite'
            >
                <span className={`inline-block w-4 h-4 rounded-full ${swatch[parseTagColor(category)]}`} />
                {category}
            </div>
        </>
    );
};

export default TagLineup;
