import React, { useLayoutEffect, useRef, useState } from 'react';

import { DROP_TIME, Slider, SliderCell, SliderRow } from '../game/Slider';
import { generateDropAnimation, generateScrambleAnimation } from '../utils/animationUtils';
import { useAnimationFrame } from '../hooks/useAnimationFrame';
import BlockTile from '../BlockTile';

interface Layout {
    cellWidth: number;
    cellHeight: number;
    scale: number;
}

function snap(layout: Layout, px: number): number {
    return Math.round(px * layout.scale) / layout.scale;
}

function span(layout: Layout, start: number, size: number): [number, number] {
    const from = snap(layout, start * size);
    return [from, snap(layout, (start + 1) * size) - from];
}

function rowTransform(layout: Layout, row: SliderRow): string {
    return `translateX(${snap(layout, row.offset * layout.cellWidth)}px)`;
}

function useLayout(game: Slider, ref: React.RefObject<HTMLDivElement>): Layout | null {
    const [layout, setLayout] = useState<Layout | null>(null);

    useLayoutEffect(() => {
        const element = ref.current;
        if (!element) return;
        const measure = () => setLayout({
            cellWidth: element.clientWidth / game.width,
            cellHeight: element.clientHeight / game.height,
            scale: window.devicePixelRatio || 1,
        });
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(element);
        return () => observer.disconnect();
    }, [game, ref]);

    return layout;
}

const SliderBoard = (props: { game: Slider }) => {
    const { game } = props;
    const boardRef = useRef<HTMLDivElement>(null);
    const rowRefs = useRef(new Map<number, HTMLDivElement>());
    const layout = useLayout(game, boardRef);

    useAnimationFrame((elapsed) => {
        game.tick(elapsed);
        if (!layout) return;
        for (const row of game.rows) {
            const element = rowRefs.current.get(row.id);
            if (element) element.style.transform = rowTransform(layout, row);
        }
    });

    function toBoard(event: React.PointerEvent): [number, number] | null {
        const rect = boardRef.current?.getBoundingClientRect();
        if (!rect) return null;
        return [
            (event.clientX - rect.left) / rect.width * game.width,
            (rect.bottom - event.clientY) / rect.height * game.height,
        ];
    }

    function bindRow(id: number) {
        return (element: HTMLDivElement | null) => {
            if (element) rowRefs.current.set(id, element);
            else rowRefs.current.delete(id);
        };
    }

    return (
        <div
            ref={boardRef}
            className='absolute inset-0 overflow-hidden'
            onPointerMove={(event) => game.pointAt(toBoard(event))}
            onPointerLeave={() => game.pointAt(null)}
            onPointerDown={(event) => game.clickAt(toBoard(event))}
        >
            {layout && game.rows.map((row, y) => {
                const [bottom, height] = span(layout, y, layout.cellHeight);
                return (
                    <div
                        key={row.id}
                        ref={bindRow(row.id)}
                        className='absolute left-0 w-full'
                        style={{ bottom, height, transform: rowTransform(layout, row) }}
                    >
                        {row.cells.flatMap((cell) => [0, -1].map((wrap) => (
                            <SliderCellView
                                key={`${cell.id}:${wrap}`}
                                game={game}
                                cell={cell}
                                bounds={span(layout, cell.x + wrap * game.width, layout.cellWidth)}
                            />
                        )))}
                    </div>
                );
            })}
        </div>
    );
}

const SliderCellView = (props: { game: Slider; cell: SliderCell; bounds: [number, number] }) => {
    const { game, cell } = props;
    const scramble = game.scrambleOffset.get(cell.id);
    const landing = game.landing.get(cell.id);
    const animation = scramble
        ? generateScrambleAnimation(scramble)
        : landing ? generateDropAnimation(DROP_TIME, landing.dx) : null;

    const style = {
        left: props.bounds[0],
        width: props.bounds[1],
        ...animation?.style,
    } as React.CSSProperties;

    return (
        <div className={`absolute top-0 h-full p-[1px] ${game.isHighlighted(cell.id) ? 'cursor-pointer' : ''}`} style={style}>
            <BlockTile block={cell.block} highlighted={game.isHighlighted(cell.id)} />
        </div>
    );
}

export default SliderBoard;
