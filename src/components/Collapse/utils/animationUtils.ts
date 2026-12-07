import { ensureKeyframes, ensureColumnKeyframes, ensureScrambleKeyframes, ensureDropKeyframes } from './animationKeyframes';

export interface AnimationConfig {
    fallHeight: number;
    slideDistance: number;
}

export interface AnimationStyles {
    style: React.CSSProperties;
    // className: string;
}

// Base animation speed constants (in seconds per cell)
export const FALL_SPEED = 0.1; // seconds per cell height
export const GRAVITY_FALL_SPEED = 0.06;
const SLIDE_SPEED = 0.1; // seconds per cell width

/**
 * Generates dynamic animation styles for a falling and sliding block
 * Uses CSS animations with dynamically calculated keyframe percentages
 * @param config Animation configuration
 * @returns CSS styles and className for the animation
 */
export function generateBlockAnimation(fallHeight: number, fallSpeed: number = FALL_SPEED): AnimationStyles {

    const fallDuration = Math.abs(fallHeight) * fallSpeed;

    const animationName = `blockFall_${Math.abs(fallHeight)}${fallHeight < 0 ? 'n' : ''}`;
    
    if (typeof document !== 'undefined') {
        ensureKeyframes(
            animationName,
            fallHeight,
        );
    }

    const style: React.CSSProperties = {
        animationName: animationName,
        animationDuration: `${fallDuration}s`,
        animationTimingFunction: 'linear',
        animationFillMode: 'backwards',
    } as React.CSSProperties;

    return {
        style,
    };
}

export function generateColumnAnimation(
    slideDistance: number,
    delay: number = 0
): React.CSSProperties {
    const slideDuration = Math.abs(slideDistance) * SLIDE_SPEED;

    const animationName = `columnSlide_${Math.abs(slideDistance)}${Math.sign(slideDistance) === 1 ? 'n' : ''}`;

    if (typeof document !== 'undefined') {
        ensureColumnKeyframes(
            animationName,
            slideDistance,
        );
    }

    const style: React.CSSProperties = {
        animationName: animationName,
        animationDuration: `${slideDuration}s`,
        animationTimingFunction: 'linear',
        animationDelay: `${delay}s`,
        animationFillMode: 'both',
    } as React.CSSProperties;

    // return {
    //     '--slide-distance': `${slideDistance * 100}%`,
    //     '--slide-duration': `${slideDuration}s`,
    //     '--slide-delay': `${delay}s`,
    //     animation: `columnSlide var(--slide-duration) linear var(--slide-delay) forwards`,
    //     animationFillMode: 'backwards',
    // } as React.CSSProperties;
    return style;
}

export function calculateSlideDelay(maxFallHeight: number, fallSpeed: number = FALL_SPEED): number {
    return maxFallHeight * fallSpeed;
}


export function generateScrambleAnimation(offset: [number, number]): AnimationStyles {
    if (typeof document !== 'undefined') {
        ensureScrambleKeyframes();
    }

    const style = {
        '--scramble-x': `${offset[0] * 100}%`,
        '--scramble-y': `${-offset[1] * 100}%`,
        animationName: 'blockScramble',
        animationDuration: '0.5s',
        animationTimingFunction: 'cubic-bezier(0.65, 0, 0.35, 1)',
        animationFillMode: 'backwards',
    } as React.CSSProperties;

    return { style };
}

export function generateDropAnimation(durationMs: number, dx: number): AnimationStyles {
    if (typeof document !== 'undefined') {
        ensureDropKeyframes();
    }

    const style = {
        '--drop-x': `${dx * 100}%`,
        animationName: 'blockDrop',
        animationDuration: `${durationMs}ms`,
        animationTimingFunction: 'linear',
        animationFillMode: 'backwards',
    } as React.CSSProperties;

    return { style };
}
