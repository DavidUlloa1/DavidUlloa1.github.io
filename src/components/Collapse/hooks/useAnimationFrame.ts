import { useEffect, useRef } from 'react';

export function useAnimationFrame(callback: (elapsed: number, now: number) => void) {
    const callbackRef = useRef(callback);
    callbackRef.current = callback;

    useEffect(() => {
        let last = performance.now();
        let frame: number;
        const step = (now: number) => {
            callbackRef.current(now - last, now);
            last = now;
            frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
    }, []);
}
