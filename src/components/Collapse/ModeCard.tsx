import React from 'react';

import { ModeOption } from './game/modes';
import { lockIcon } from './icons/gameIcons';

const ModeCard = (props: {
        option: ModeOption;
        onSelect: () => void;
    }
) => {
    const { option } = props;
    const icon = option.mode?.icon;

    if (option.locked || !icon) {
        return (
            <div className='relative w-[130px] h-[130px] rounded-lg flex flex-col items-center justify-center gap-2 opacity-40 cursor-not-allowed'>
                <div className='size-14 flex items-center justify-center'>{lockIcon}</div>
                <h2 className='text-xl'>{option.name}</h2>
            </div>
        );
    }

    const content = (iconClass: string, textClass: string) => (
        <>
            {icon(`size-14 ${iconClass}`)}
            <h2 className={`text-xl ${textClass}`}>{option.name}</h2>
        </>
    );

    return (
        <div className='group relative w-[130px] h-[130px] rounded-lg overflow-hidden cursor-pointer select-none' onClick={props.onSelect}>
            <div className='absolute inset-0 flex flex-col items-center justify-center gap-2'>
                {content('text-dv-blue', 'text-light-text-main dark:text-dark-text-main')}
            </div>
            <div
                aria-hidden
                className='absolute inset-0 flex flex-col items-center justify-center gap-2 bg-dv-blue pointer-events-none transition-[clip-path] duration-300 ease-out [clip-path:polygon(185%_15%,185%_100%,100%_100%)] group-hover:[clip-path:polygon(100%_15%,100%_100%,15%_100%)]'
            >
                {content('text-light-bg dark:text-dark-bg', 'text-light-bg dark:text-dark-bg')}
            </div>
        </div>
    );
}

export default ModeCard;
