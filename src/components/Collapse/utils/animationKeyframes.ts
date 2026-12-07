/**
 * Dynamically generates CSS keyframes for block animations
 * Since CSS doesn't support variables in keyframe percentages,
 * we generate the keyframes as a style element
 */

export function generateKeyframes(
    animationName: string,
    fallHeight: number,
): string {
    return `
        @keyframes ${animationName} {
            0% {
                transform: translateY(${-fallHeight * 100}%) translateX(0);
            }
            100% {
                transform: translateY(0) translateX(0%);
            }
        }
    `;
}


export function generateColumnKeyframes(
    animationName: string,
    slideDistance: number,
): string {
    return `
        @keyframes ${animationName} {
            0% {
                transform: translateX(${-slideDistance * 100}%);
            }
            100% {
                transform: translateX(0);
            }
        }
    `;
}

/**
 * Injects keyframes into the document if they don't already exist
 */
export function ensureKeyframes(
    animationName: string,
    fallHeight: number,
): void {
    // Check if keyframes already exist
    const existingStyle = document.getElementById(`keyframes-${animationName}`);
    if (existingStyle) {
        return;
    }

    // Create and inject style element
    const style = document.createElement('style');
    style.id = `keyframes-${animationName}`;
    style.textContent = generateKeyframes(
        animationName,
        fallHeight,
    );
    document.head.appendChild(style);
}


export function ensureColumnKeyframes(
    animationName: string,
    slideDistance: number,
): void {
    const existingStyle = document.getElementById(`keyframes-${animationName}`);
    if (existingStyle) {
        return;
    }

    const style = document.createElement('style');
    style.id = `keyframes-${animationName}`;
    style.textContent = generateColumnKeyframes(
        animationName,
        slideDistance,
    );
    document.head.appendChild(style);
}

export function ensureScrambleKeyframes(): void {
    if (document.getElementById('keyframes-blockScramble')) {
        return;
    }

    const style = document.createElement('style');
    style.id = 'keyframes-blockScramble';
    style.textContent = `
        @keyframes blockScramble {
            0% {
                transform: translate(var(--scramble-x), var(--scramble-y));
            }
            100% {
                transform: translate(0, 0);
            }
        }
    `;
    document.head.appendChild(style);
}

export function ensureDropKeyframes(): void {
    if (document.getElementById('keyframes-blockDrop')) {
        return;
    }

    const style = document.createElement('style');
    style.id = 'keyframes-blockDrop';
    style.textContent = `
        @keyframes blockDrop {
            0% {
                transform: translate(var(--drop-x), -100%);
            }
            100% {
                transform: translate(0, 0);
            }
        }
    `;
    document.head.appendChild(style);
}
