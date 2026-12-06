import React from 'react';

import { parseBlockColor } from './utils/blockUtils';
import { Color } from './types/game.types';
import { Explosion, Grid } from './game/Grid';

const PARTICLE_SIZE = 0.3;
const INNER_RADIUS = 0.6;

const BombExplosion = (props: {
        explosion: Explosion;
        game: Grid;
    }
) => {
    const { explosion, game } = props;

    const blockColor = explosion.block.color == Color.NONE ? 'bg-dv-orange' : parseBlockColor(explosion.block);
    const color = blockColor == 'none' ? 'bg-dark-quote dark:bg-light-quote' : blockColor;

    const position = {
        width: `calc(100% / ${game.width})`,
        left: `calc(100% * ${explosion.pos[0]} / ${game.width})`,
        transform: `translateY(${-explosion.pos[1] * 100}%)`,
    } as React.CSSProperties;

    return (
        <div className='absolute bottom-0 aspect-square' style={position}>
            {explosion.particles.map((particle, i) => {
                const start = (INNER_RADIUS * 100) / PARTICLE_SIZE;
                const travel = (particle.distance * 100) / PARTICLE_SIZE;
                const style = {
                    width: `${PARTICLE_SIZE * 100}%`,
                    '--sx': `${Math.cos(particle.angle) * start}%`,
                    '--sy': `${Math.sin(particle.angle) * start}%`,
                    '--dx': `${Math.cos(particle.angle) * travel}%`,
                    '--dy': `${Math.sin(particle.angle) * travel}%`,
                } as React.CSSProperties;

                return (
                    <div
                        key={i}
                        className={`absolute left-1/2 top-1/2 aspect-square rounded-[2px] animate-explode ${color}`}
                        style={style}
                        onAnimationEnd={i == 0 ? () => game.removeExplosion(explosion.id) : undefined}
                    />
                );
            })}
        </div>
    );
}

export default BombExplosion;
