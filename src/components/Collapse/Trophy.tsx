import React, { useEffect, useState } from 'react';

interface TrophyProps {
    show: boolean;
    onAnimationEnd: () => void;
}

const Trophy: React.FC<TrophyProps> = ({ show, onAnimationEnd }) => {
    const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
        if (show) {
            setIsAnimating(true);
            // Start fade out after 1.5s (0.5s enter + 1s hold)
            const fadeTimer = setTimeout(() => {
                setIsAnimating(false);
                // Call onAnimationEnd after fade-out completes (1.5s)
                const endTimer = setTimeout(() => {
                    onAnimationEnd();
                }, 1500);
                return () => clearTimeout(endTimer);
            }, 1500);
            return () => clearTimeout(fadeTimer);
        }
    }, [show, onAnimationEnd]);

    if (!show && !isAnimating) {
        return null;
    }

    return (
        <div 
            className={`absolute top-4 left-1/2 z-30 pointer-events-none ${
                isAnimating ? 'animate-trophy-enter' : 'animate-trophy-exit'
            }`}
        >
            <img
                src="/collapse/clean_sweep.png"
                alt="Trophy"
                className="w-32 h-32 md:w-40 md:h-40 object-contain"
            />
        </div>
    );
};

export default Trophy;

