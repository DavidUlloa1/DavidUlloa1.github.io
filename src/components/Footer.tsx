import React from 'react';

const Footer = (props:{
        mode: Mode,
        text?: string
    }
) => {
    return (
        <div className='w-full max-w-screen-lg text-center text-xs mt-auto text-light-text-2 dark:text-dark-text-2 py-4'>{props.text}</div>
    );
}

export default Footer;