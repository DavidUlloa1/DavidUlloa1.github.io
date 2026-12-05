import React from 'react';

import Link from 'next/link'

const NavButton = (props:{
        a: string,
        children?: React.ReactNode
    }
) => {
    return (
        <Link href={props.a}>
            <div className="h-full w-20 mx-2 gap-2 text-center text-base font-normal hover:font-bold hover:cursor-pointer">
                {props.children}
            </div>
        </Link>
    );
}

export default NavButton;