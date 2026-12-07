import React from 'react';

import { Game } from './game/Game';
import FireworkCell from './FireworkCell';
import BombExplosion from './BombExplosion';

const PoppedLayer = (props: { game: Game }) => {
    const { game } = props;
    if (game.popped.length === 0 && game.explosions.length === 0) return null;
    return (
        <div className="absolute inset-0 pointer-events-none z-10">
            {game.popped.map((cell) => (
                <FireworkCell key={cell.id} cell={cell} game={game}/>
            ))}
            {game.explosions.map((explosion) => (
                <BombExplosion key={explosion.id} explosion={explosion} game={game}/>
            ))}
        </div>
    );
}

export default PoppedLayer;
