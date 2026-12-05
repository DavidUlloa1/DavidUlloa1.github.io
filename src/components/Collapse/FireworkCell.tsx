// import React from 'react';

// import { parseBlockColor, parseBlockType } from './utils/blockUtils';
// import { Block } from './types/game.types';
// import { getFallAnim } from './utils/animationUtils';
// import { Grid } from './game/Grid';

// const FireworkCell = (props:{
//         pos: [number, number];
//         block: Block;
//         game: Grid;
//     }
// ) => {
//     const color = parseBlockColor(props.block);

//     const fallHeight = props.game.fallDuration.length > 0 ? props.game.fallDuration[props.pos[0]][props.pos[1]] : 0
//     const rotation = Math.floor(Math.random() * 31) - 15;

//     const animData = getFallAnim(fallHeight)
//     const animation = {
//         // animationName: animData[0],
//         animationDuration: `${animData[1]}s`,
//         animationFillMode: 'backwards'
//     } as React.CSSProperties;

//     return (
//         // <div className={containerClasses} onMouseEnter={setCache} onMouseMove={checkChange} onMouseLeave={deleteCache} onMouseDown={goClear}>
//         // <div className={`w-full aspect-square p-[1px] animate-[fall_2s_1]`} style={{animationIterationCount: props.game.fallDuration.length > 0 ? props.game.fallDuration[props.pos[0]][props.pos[1]] : 0, }} onMouseEnter={setCache} onMouseMove={checkChange} onMouseLeave={deleteCache} onMouseDown={goClear}>
//         // <div className={`w-full aspect-square p-[1px] transition-transform ease-linear ${animData[0]}`} style={animation} onMouseEnter={setCache} onMouseMove={checkChange} onMouseLeave={deleteCache} onMouseDown={goClear}>
//         //     <div className={`size-full rounded-[4px] flex items-center justify-center shadow-xl dark:shadow-none text-black ${color == 'none' ? 'bg-dark-quote dark:bg-light-quote' : color} ${props.game.validCache() && props.game.cache.has(props.game.index(props.pos)) ? 'ring-2 ring-black dark:ring-white cursor-pointer' : ''}`}>
//         //         {parseBlockType(props.block)}
//         //         {/* {props.game.fallDuration.length > 0 ? props.game.fallDuration[props.pos[0]][props.pos[1]] : ''} */}
//         //         {/* {props.game.slideDuration[props.pos[0]]} */}
//         //     </div>
//         // </div>
//         <div className={`w-full aspect-square p-[1px] animate-despawn transition-transform ease-linear pointer-events-none`}>
//             <div className={`size-full rounded-[4px] flex items-center justify-center shadow-xl dark:shadow-none text-black ${color == 'none' ? 'bg-dark-quote dark:bg-light-quote' : color}`} style={{ transform: `rotate(${rotation}deg)` }}>
//                 {parseBlockType(props.block)}
//                 {/* {props.game.fallDuration.length > 0 ? props.game.fallDuration[props.pos[0]][props.pos[1]] : ''} */}
//                 {/* {props.game.slideDuration[props.pos[0]]} */}
//             </div>
//         </div>
//     );
// }

// export default FireworkCell;