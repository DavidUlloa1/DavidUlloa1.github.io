import React from 'react';

const Footer = (props:{
        mode: Mode,
        text?: string
    }
) => {
    return (
        <div className='w-full max-w-screen-lg text-center text-xs mt-auto text-light-text-2 dark:text-dark-text-2 py-4'><span className='rounded-full px-3 py-1 bg-light-bg dark:bg-dark-bg'>{props.text}</span></div>
    );
}

export default Footer;