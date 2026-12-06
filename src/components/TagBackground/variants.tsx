import React from 'react';

// Every background is drawn in a 2400 x 500 box anchored to the bottom-center of
// the screen with `xMidYMax slice`, so one unit is roughly one CSS pixel on a
// laptop. Phones see only the middle ~450 units, so each design keeps its
// "hero" shape near x = 1200.
//
// A variant is two layers, matching the two panes: `back` slides in from the
// left and `front` from the right. Colors come from CSS variables
// (--tb-back / --tb-front) so one drawing serves light and dark mode.

export const VB_W = 2400;
export const VB_H = 500;
const W = VB_W;
const H = VB_H;
const CX = W / 2;

export type TagVariant = {
    name: string;
    blurb: string;
    back: React.ReactNode;
    front: React.ReactNode;
};

// ---------- drawing helpers ----------

const BF: React.CSSProperties = { fill: 'var(--tb-back)' };
const FF: React.CSSProperties = { fill: 'var(--tb-front)' };
const stroke = (color: 'back' | 'front', width: number): React.CSSProperties => ({
    fill: 'none',
    stroke: `var(--tb-${color})`,
    strokeWidth: width,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
});

/** Deterministic PRNG so every visit draws the same skyline. */
function rng(seed: number) {
    let s = seed;
    return () => {
        s = (s + 0x6d2b79f5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const n = (v: number) => Math.round(v * 10) / 10;

/** Close an open top edge down to the bottom of the box. */
const toBottom = (d: string) => `${d} L ${W + 60} ${H + 10} L -60 ${H + 10} Z`;

type Harmonic = [amp: number, wavelength: number, phase: number];

function waveY(x: number, y: number, parts: Harmonic[]) {
    let yy = y;
    for (const [a, wl, p] of parts) yy += a * Math.sin((2 * Math.PI * x) / wl + p);
    return yy;
}

function waveLine(y: number, parts: Harmonic[], step = 12) {
    let d = '';
    for (let x = -48; x <= W + 48; x += step) {
        d += `${d ? ' L' : 'M'} ${x} ${n(waveY(x, y, parts))}`;
    }
    return d;
}

const wave = (y: number, parts: Harmonic[]) => toBottom(waveLine(y, parts));

/** Column heights (in cells) from a bounded random walk. */
function walk(seed: number, count: number, min: number, max: number) {
    const r = rng(seed);
    let c = Math.round((min + max) / 2);
    return Array.from({ length: count }, () => {
        const roll = r();
        if (roll < 0.3) c = Math.max(min, c - 1);
        else if (roll > 0.7) c = Math.min(max, c + 1);
        return c;
    });
}

function stepped(heights: number[], cell: number, x0: number) {
    let d = `M ${x0} ${H + 10}`;
    heights.forEach((c, i) => {
        const x = x0 + i * cell;
        const y = H - c * cell;
        d += ` L ${x} ${y} L ${x + cell} ${y}`;
    });
    return `${d} L ${x0 + heights.length * cell} ${H + 10} Z`;
}

const circle = (cx: number, cy: number, r: number) =>
    `M ${n(cx - r)} ${n(cy)} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`;

/** Jittered grid of points: even spread without obvious rows. */
function scatter(seed: number, x0: number, x1: number, y0: number, y1: number, gap: number) {
    const r = rng(seed);
    const pts: { x: number; y: number; r: () => number }[] = [];
    for (let y = y0; y < y1; y += gap) {
        for (let x = x0; x < x1; x += gap) {
            pts.push({ x: x + (r() - 0.5) * gap * 0.8, y: y + (r() - 0.5) * gap * 0.8, r });
        }
    }
    return pts;
}

/** Turn a bitmap (rows of '#' and '.') into one path at pixel size `px`. */
function sprite(rows: string[], x: number, y: number, px: number) {
    let d = '';
    rows.forEach((row, j) => {
        [...row].forEach((ch, i) => {
            if (ch === '#') d += `M ${n(x + i * px)} ${n(y + j * px)} h ${px} v ${px} h ${-px} Z `;
        });
    });
    return d;
}

// ---------- MIT (sand) ----------

function dunes(seed: number, baseY: number, hMin: number, hMax: number, wMin: number, wMax: number) {
    const r = rng(seed);
    let x = -400;
    let y = baseY;
    let d = `M ${x} ${y}`;
    while (x < W + 200) {
        const w = wMin + r() * (wMax - wMin);
        const h = hMin + r() * (hMax - hMin);
        const cx = x + w * 0.7; // crest sits downwind
        const cy = baseY - h;
        const nx = x + w;
        const ny = baseY + (r() - 0.5) * 24;
        // long gentle windward slope, then a short steep slip face
        d += ` C ${n(x + w * 0.3)} ${n(y)} ${n(cx - w * 0.28)} ${n(cy)} ${n(cx)} ${n(cy)}`;
        d += ` C ${n(cx + w * 0.07)} ${n(cy + h * 0.1)} ${n(nx - w * 0.14)} ${n(ny)} ${n(nx)} ${n(ny)}`;
        x = nx;
        y = ny;
    }
    return `${d} L ${x} ${H + 10} L -400 ${H + 10} Z`;
}

const sandDunes: TagVariant = {
    name: 'Dunes',
    blurb: 'Two ranges of wind-swept dunes with sharp crests.',
    back: <path style={BF} d={dunes(11, 300, 110, 190, 420, 700)} />,
    front: <path style={FF} d={dunes(29, 430, 70, 140, 320, 520)} />,
};

const sandRipples: TagVariant = (() => {
    const lines: string[] = [];
    for (let i = 0; i < 7; i++) {
        lines.push(waveLine(290 + i * 30, [[5, 120 + i * 6, i * 1.7], [3, 47, i]], 8));
    }
    return {
        name: 'Ripples',
        blurb: 'One dune range with wind ripples in the sand.',
        back: <path style={BF} d={dunes(7, 290, 60, 120, 600, 900)} />,
        front: <path style={stroke('front', 6)} d={lines.join(' ')} />,
    };
})();

const sandDome: TagVariant = (() => {
    // Building 10's portico and the Great Dome, centered.
    let front = '';
    front += `M 560 ${H + 10} V 360 H 1840 V ${H + 10} Z`; // wings
    front += `M 1000 ${H + 10} V 300 H 1400 V ${H + 10} Z`; // central block
    front += 'M 985 300 H 1415 V 284 H 985 Z'; // cornice
    front += 'M 1060 284 V 236 H 1340 V 284 Z'; // drum
    front += 'M 1050 238 A 150 118 0 0 1 1350 238 Z'; // dome
    front += 'M 1186 124 V 92 H 1214 V 124 Z'; // lantern
    // the back color shows through as column gaps and windows
    const gaps: React.ReactNode[] = [];
    for (let i = 0; i < 8; i++) {
        gaps.push(<rect key={`c${i}`} style={BF} x={1030 + i * 44} y={322} width={22} height={160} rx={4} />);
    }
    for (let side = 0; side < 2; side++) {
        for (let i = 0; i < 8; i++) {
            for (let j = 0; j < 3; j++) {
                const x = side === 0 ? 600 + i * 48 : 1440 + i * 48;
                gaps.push(<rect key={`w${side}-${i}-${j}`} style={BF} x={x} y={384 + j * 40} width={22} height={24} rx={2} />);
            }
        }
    }
    return {
        name: 'Great Dome',
        blurb: 'Building 10 and the dome rising over low dunes.',
        back: <path style={BF} d={dunes(3, 390, 40, 90, 500, 800)} />,
        front: (
            <>
                <path style={FF} d={front} />
                {gaps}
            </>
        ),
    };
})();

// ---------- Urban Design (silver) ----------

function towers(seed: number, minH: number, maxH: number, minW: number, maxW: number, gap: number) {
    const r = rng(seed);
    const out: { x: number; w: number; h: number; spire: boolean }[] = [];
    let x = -80;
    while (x < W + 80) {
        const w = minW + r() * (maxW - minW);
        // taller buildings near the middle, like a downtown core
        const centrality = 1 - Math.min(1, Math.abs(x + w / 2 - CX) / 1300);
        const h = minH + (maxH - minH) * (0.35 * r() + 0.65 * r() * (0.4 + 0.6 * centrality));
        out.push({ x, w, h, spire: r() > 0.82 });
        x += w + gap * r();
    }
    return out;
}

const urbanSkyline: TagVariant = (() => {
    let back = '';
    for (const t of towers(5, 150, 400, 60, 150, 10)) {
        back += `M ${n(t.x)} ${H + 10} V ${n(H - t.h)} H ${n(t.x + t.w)} V ${H + 10} Z `;
        if (t.spire) back += `M ${n(t.x + t.w / 2 - 3)} ${n(H - t.h)} V ${n(H - t.h - 50)} h 6 V ${n(H - t.h)} Z `;
    }
    let front = '';
    let windows = '';
    for (const t of towers(17, 80, 230, 70, 170, 6)) {
        const top = H - t.h;
        front += `M ${n(t.x)} ${H + 10} V ${n(top)} H ${n(t.x + t.w)} V ${H + 10} Z `;
        const cols = Math.max(1, Math.floor((t.w - 16) / 22));
        const pad = (t.w - cols * 22 + 10) / 2;
        for (let y = top + 18; y < H - 20; y += 30) {
            for (let c = 0; c < cols; c++) windows += `M ${n(t.x + pad + c * 22)} ${n(y)} h 12 v 16 h -12 Z `;
        }
    }
    return {
        name: 'Skyline',
        blurb: 'A downtown core in two depths, lit windows up front.',
        back: <path style={BF} d={back} />,
        front: (
            <>
                <path style={FF} d={front} />
                <path style={BF} d={windows} />
            </>
        ),
    };
})();

const urbanRowhouses: TagVariant = (() => {
    let back = '';
    for (const t of towers(41, 200, 380, 70, 140, 30)) {
        back += `M ${n(t.x)} ${H + 10} V ${n(H - t.h)} H ${n(t.x + t.w)} V ${H + 10} Z `;
    }
    const r = rng(77);
    let front = '';
    let detail = '';
    let x = -60;
    while (x < W + 60) {
        const w = 100 + r() * 50;
        const wall = 110 + r() * 60;
        const roof = 40 + r() * 30;
        const top = H - wall;
        front += `M ${n(x)} ${H + 10} V ${n(top)} L ${n(x + w / 2)} ${n(top - roof)} L ${n(x + w)} ${n(top)} V ${H + 10} Z `;
        if (r() > 0.5) front += `M ${n(x + w * 0.7)} ${n(top - roof * 0.5)} v -40 h 16 v ${n(40 - roof * 0.35)} Z `;
        // two windows and a door
        detail += `M ${n(x + w * 0.2)} ${n(top + 24)} h 22 v 28 h -22 Z M ${n(x + w * 0.8 - 22)} ${n(top + 24)} h 22 v 28 h -22 Z `;
        detail += `M ${n(x + w / 2 - 13)} ${H} v -50 a 13 13 0 0 1 26 0 v 50 Z `;
        x += w + 4;
    }
    return {
        name: 'Row houses',
        blurb: 'A street of gabled houses in front of the towers.',
        back: <path style={BF} d={back} />,
        front: (
            <>
                <path style={FF} d={front} />
                <path style={BF} d={detail} />
            </>
        ),
    };
})();

const urbanTransit: TagVariant = (() => {
    // Transit-map lines: only horizontal, vertical and 45° runs.
    const routes: [number, number][][] = [
        [[-50, 250], [700, 250], [800, 350], [1500, 350], [1600, 250], [2450, 250]],
        [[-50, 430], [900, 430], [1060, 270], [1340, 270], [1500, 430], [2450, 430]],
        [[420, 550], [420, 330], [520, 230], [1000, 230], [1100, 330], [1100, 550]],
        [[1900, 550], [1900, 340], [1800, 240], [1300, 240]],
        [[1200, 550], [1200, 390], [2450, 390]],
    ];
    const lines = routes.map((pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' ')).join(' ');
    const stations: [number, number][] = [
        [300, 250], [800, 350], [1150, 350], [1500, 350], [2000, 250], [600, 430], [1060, 270], [1340, 270],
        [1800, 430], [420, 400], [760, 230], [1100, 450], [1900, 420], [1550, 240], [1200, 390], [1650, 390], [2200, 390],
    ];
    return {
        name: 'Transit map',
        blurb: 'A subway diagram: 45° lines and transfer stations.',
        back: <path style={BF} d={wave(210, [[14, 900, 0.4]])} />,
        front: (
            <>
                <path style={stroke('front', 16)} d={lines} />
                {stations.map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r={13} style={{ ...BF, stroke: 'var(--tb-front)', strokeWidth: 7 }} />
                ))}
            </>
        ),
    };
})();

// ---------- Video Games (gold) ----------

const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
const STAR = ['...#...', '..###..', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'];
const COIN = ['.###.', '##.##', '##.##', '##.##', '.###.'];
const QBLOCK = ['.###.', '#...#', '...#.', '..#..', '.....', '..#..'];

const gamesPixelHills: TagVariant = (() => {
    const backH = walk(4, 64, 5, 8);
    const frontH = walk(9, 64, 2, 4);
    let blocks = '';
    let marks = '';
    [1040, 1080, 1120, 1240].forEach((x) => {
        blocks += `M ${x} 170 h 40 v 40 h -40 Z `;
        marks += sprite(QBLOCK, x + 10, 178, 4);
    });
    let coins = '';
    [1500, 1560, 1620, 760, 820].forEach((x) => (coins += sprite(COIN, x, 210, 6)));
    return {
        name: 'Pixel hills',
        blurb: 'Blocky 8-bit terrain with ? blocks and coins.',
        back: <path style={BF} d={stepped(backH, 40, -80)} />,
        front: (
            <>
                <path style={FF} d={stepped(frontH, 40, -60)} />
                <path style={FF} d={blocks + coins} />
                <path style={BF} d={marks} />
            </>
        ),
    };
})();

const gamesBlockStack: TagVariant = (() => {
    const cell = 40;
    const heights = walk(23, 62, 1, 6).map((h, i) => h + (i % 7 === 3 ? 1 : 0));
    let cells = '';
    let bevel = '';
    heights.forEach((h, i) => {
        const x = -40 + i * cell;
        for (let j = 0; j < h; j++) {
            const y = H - (j + 1) * cell;
            cells += `M ${x + 2} ${y + 2} h 36 v 36 h -36 Z `;
            bevel += `M ${x + 10} ${y + 10} h 20 v 20 h -20 Z `;
        }
    });
    return {
        name: 'Block stack',
        blurb: 'A falling-block puzzle well, stacked high.',
        back: <path style={BF} d={stepped(heights.map((h) => h + 2), cell, -40)} />,
        front: (
            <>
                <path style={FF} d={cells} />
                <path style={stroke('back', 4)} d={bevel} />
            </>
        ),
    };
})();

const gamesSprites: TagVariant = (() => {
    let d = '';
    const art = [HEART, STAR, COIN, HEART, STAR];
    scatter(31, -40, W + 40, 220, 470, 110).forEach((p, i) => {
        d += sprite(art[i % art.length], p.x, p.y, 8);
    });
    return {
        name: 'Power-ups',
        blurb: 'Pixel hearts, stars and coins scattered on the field.',
        back: <path style={BF} d={stepped(walk(2, 104, 11, 13), 24, -60)} />,
        front: <path style={FF} d={d} />,
    };
})();

// ---------- Math & Science (orange) ----------

const mathWaves: TagVariant = {
    name: 'Interference',
    blurb: 'Two superposed sine waves, one per pane.',
    back: <path style={BF} d={wave(230, [[55, 900, 0], [28, 410, 1]])} />,
    front: <path style={FF} d={wave(340, [[42, 620, 2], [26, 250, 0.5]])} />,
};

const mathArea: TagVariant = (() => {
    let grid = '';
    for (let x = 0; x <= W; x += 60) grid += `M ${x} 150 V ${H} `;
    for (let y = 150; y <= H; y += 60) grid += `M 0 ${y} H ${W} `;
    const bumps: [number, number, number][] = [[1200, 250, 170], [620, 140, 220], [1820, 180, 140], [2300, 120, 160], [150, 110, 180]];
    let curve = 'M -40 470';
    for (let x = -40; x <= W + 40; x += 10) {
        let y = 470;
        for (const [c, a, s] of bumps) y -= a * Math.exp(-((x - c) ** 2) / (2 * s * s));
        curve += ` L ${x} ${n(y)}`;
    }
    curve += ` L ${W + 40} 470 Z`;
    return {
        name: 'Area under the curve',
        blurb: 'Graph paper with a shaded integral.',
        back: (
            <>
                <rect style={BF} x={-60} y={150} width={W + 120} height={H} />
                <path style={stroke('front', 2)} d={grid} />
            </>
        ),
        front: (
            <>
                <path style={FF} d={curve} />
                <path style={stroke('front', 5)} d={`M -40 472 H ${W + 40}`} />
            </>
        ),
    };
})();

const mathHex: TagVariant = (() => {
    const top = (x: number) => waveY(x, 240, [[50, 1400, 0.6]]);
    const r = 36;
    const hw = Math.sqrt(3) * r;
    const rand = rng(13);
    let hexes = '';
    let rings = '';
    for (let row = 0; row * 1.5 * r < H + r; row++) {
        const cy = 120 + row * 1.5 * r;
        for (let col = -1; col * hw < W + hw; col++) {
            const cx = col * hw + (row % 2 ? hw / 2 : 0);
            if (cy < top(cx) + 44) continue;
            let d = '';
            for (let k = 0; k < 6; k++) {
                const a = (Math.PI / 3) * k + Math.PI / 6;
                d += `${k ? 'L' : 'M'} ${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))} `;
            }
            hexes += d + 'Z ';
            if (rand() > 0.82) rings += circle(cx, cy, 17) + ' ';
        }
    }
    return {
        name: 'Benzene lattice',
        blurb: 'A honeycomb of carbon rings with a few aromatic circles.',
        back: <path style={BF} d={wave(240, [[50, 1400, 0.6]])} />,
        front: <path style={stroke('front', 5)} d={hexes + rings} />,
    };
})();

// ---------- Climate (green) ----------

const climateHills: TagVariant = {
    name: 'Rolling hills',
    blurb: 'Soft green hills layered in two depths.',
    back: <path style={BF} d={wave(210, [[60, 1100, 0], [26, 480, 2]])} />,
    front: <path style={FF} d={wave(330, [[52, 820, 1.2], [20, 350, 0]])} />,
};

const climateForest: TagVariant = (() => {
    const r = rng(61);
    let ridge = 'M -60 260';
    let x = -60;
    let up = true;
    while (x < W + 60) {
        x += 90 + r() * 140;
        ridge += ` L ${n(x)} ${n(up ? 110 + r() * 80 : 220 + r() * 70)}`;
        up = !up;
    }
    let trees = waveLine(450, [[10, 700, 0]]) + ` L ${W + 60} ${H + 10} L -60 ${H + 10} Z `;
    x = -40;
    while (x < W + 40) {
        const h = 100 + r() * 130;
        const base = waveY(x, 450, [[10, 700, 0]]) + 6;
        const w = h * 0.42;
        for (let k = 0; k < 3; k++) {
            const tierTop = base - h + k * h * 0.22;
            const tierBot = base - h * 0.42 + k * h * 0.2;
            const tw = w * (0.55 + k * 0.25);
            trees += `M ${n(x)} ${n(tierTop)} L ${n(x + tw / 2)} ${n(tierBot)} L ${n(x - tw / 2)} ${n(tierBot)} Z `;
        }
        trees += `M ${n(x - 6)} ${n(base - h * 0.1)} h 12 v ${n(h * 0.12)} h -12 Z `;
        x += 26 + r() * 40;
    }
    return {
        name: 'Pine forest',
        blurb: 'A dense evergreen tree line under a mountain ridge.',
        back: <path style={BF} d={toBottom(ridge)} />,
        front: <path style={FF} d={trees} />,
    };
})();

const climateLeaves: TagVariant = (() => {
    const leaves = scatter(47, -20, W + 20, 150, 500, 95).map((p, i) => {
        const s = 0.7 + p.r() * 0.7;
        const rot = p.r() * 360;
        return (
            <g key={i} transform={`translate(${n(p.x)} ${n(p.y)}) rotate(${n(rot)}) scale(${n(s)})`}>
                <path style={FF} d="M 0 -30 C 18 -16 18 14 0 30 C -18 14 -18 -16 0 -30 Z" />
                <path style={stroke('back', 3)} d="M 0 -22 V 30 M 0 -4 L 8 -12 M 0 8 L -8 0" />
            </g>
        );
    });
    return {
        name: 'Falling leaves',
        blurb: 'Leaves drifting down over a hillside.',
        back: <path style={BF} d={wave(250, [[40, 1000, 0.3], [18, 430, 1]])} />,
        front: <>{leaves}</>,
    };
})();

// ---------- Writing (purple) ----------

const writingPaper: TagVariant = (() => {
    const r = rng(19);
    let torn = 'M -60 180';
    for (let x = -60; x < W + 60; x += 8 + r() * 18) torn += ` L ${n(x)} ${n(170 + r() * 26)}`;
    let rules = '';
    for (let y = 250; y < H + 10; y += 38) rules += `M -40 ${y} H ${W + 40} `;
    return {
        name: 'Torn notebook',
        blurb: 'A ruled page torn out of a notebook, margin and all.',
        back: <path style={BF} d={toBottom(torn)} />,
        front: (
            <>
                <path style={stroke('front', 3)} d={rules} />
                <path style={stroke('front', 4)} d={'M 930 205 V 520 M 944 205 V 520'} />
            </>
        ),
    };
})();

const writingCursive: TagVariant = (() => {
    // A prolate cycloid looks like a line of joined-up handwriting loops.
    let d = '';
    for (let t = -12; t < 2 * Math.PI * 22; t += 0.05) {
        const a = 18;
        const b = 46 + 10 * Math.sin(t / 3.1);
        const x = a * t * 3 - b * Math.sin(t) - 60;
        const y = 330 - b * Math.cos(t) + 6 * Math.sin(t / 5);
        d += `${d ? ' L' : 'M'} ${n(x)} ${n(y)}`;
    }
    return {
        name: 'Cursive',
        blurb: 'A long line of joined-up handwriting loops.',
        back: <path style={BF} d={wave(230, [[28, 700, 0], [14, 300, 1]])} />,
        front: (
            <>
                <path style={stroke('front', 12)} d={d} />
                <path style={stroke('front', 6)} d={waveLine(440, [[8, 900, 0.5]])} />
            </>
        ),
    };
})();

const writingInk: TagVariant = (() => {
    const r = rng(53);
    let d = waveLine(140, [[6, 500, 0], [3, 140, 2]]);
    const drips: { x: number; w: number; l: number }[] = [];
    for (let x = W + 40; x > -40; x -= 40 + r() * 90) {
        drips.push({ x, w: 14 + r() * 22, l: 20 + r() * (r() > 0.7 ? 190 : 80) });
    }
    d += ` L ${W + 48} 230`;
    for (const { x, w, l } of drips) {
        const half = w / 2;
        d += ` L ${n(x + half + 8)} 230 Q ${n(x + half)} 230 ${n(x + half)} 240 L ${n(x + half)} ${n(230 + l)}`;
        d += ` A ${n(half)} ${n(half)} 0 0 1 ${n(x - half)} ${n(230 + l)} L ${n(x - half)} 240 Q ${n(x - half)} 230 ${n(x - half - 8)} 230`;
    }
    d += ' L -48 230 Z';
    return {
        name: 'Ink drips',
        blurb: 'A brushed band of ink running down the page.',
        back: <path style={BF} d={wave(250, [[10, 800, 0]])} />,
        front: <path style={FF} d={d} />,
    };
})();

// ---------- Movies (pink) ----------

const moviesFilm: TagVariant = (() => {
    let holes = '';
    for (let x = -400; x < W + 400; x += 44) {
        holes += `M ${x} 184 h 22 v 16 h -22 Z M ${x} 310 h 22 v 16 h -22 Z `;
    }
    let frames = '';
    for (let x = -400; x < W + 400; x += 150) frames += `M ${x} 214 h 132 v 82 h -132 Z `;
    return {
        name: 'Film strip',
        blurb: 'A reel of film cutting across the frame.',
        back: <path style={BF} d={wave(250, [[18, 900, 0]])} />,
        front: (
            <g transform={`rotate(-7 ${CX} 260)`}>
                <rect style={FF} x={-400} y={170} width={W + 800} height={170} />
                <path style={BF} d={holes + frames} />
            </g>
        ),
    };
})();

const moviesPopcorn: TagVariant = (() => {
    const r = rng(89);
    const kernels: React.ReactNode[] = [];
    for (let x = -60, i = 0; x < W + 60; x += 34 + r() * 34, i++) {
        kernels.push(<circle key={i} style={BF} cx={n(x)} cy={n(215 + r() * 40)} r={n(34 + r() * 30)} />);
    }
    let stripes = '';
    for (let x = -60; x < W + 60; x += 180) stripes += `M ${x} 340 h 90 v 170 h -90 Z `;
    return {
        name: 'Popcorn',
        blurb: 'A striped bucket heaped with popcorn.',
        back: (
            <>
                {kernels}
                <rect style={BF} x={-60} y={240} width={W + 120} height={H} />
            </>
        ),
        front: <path style={FF} d={`M -60 300 H ${W + 60} V 330 H -60 Z ${stripes}`} />,
    };
})();

const moviesSpotlights: TagVariant = (() => {
    const beams: [number, number][] = [[600, -14], [980, -24], [1420, 24], [1800, 14], [260, -8], [2140, 8]];
    const d = beams
        .map(([x, deg]) => {
            const a = (deg * Math.PI) / 180;
            const len = 620;
            const tx = x + Math.sin(a) * len;
            const ty = H + 20 - Math.cos(a) * len;
            const hw = 150;
            return `M ${x - 14} ${H + 20} L ${n(tx - hw * Math.cos(a))} ${n(ty - hw * Math.sin(a))} L ${n(tx + hw * Math.cos(a))} ${n(ty + hw * Math.sin(a))} L ${x + 14} ${H + 20} Z`;
        })
        .join(' ');
    return {
        name: 'Spotlights',
        blurb: 'Premiere searchlights sweeping up from the stage.',
        back: <path style={BF} d={wave(340, [[6, 1200, 0]])} />,
        front: <path style={FF} d={d} />,
    };
})();

// ---------- Japan & Anime (red) ----------

const japanSeigaiha: TagVariant = (() => {
    const R = 44;
    const rows: React.ReactNode[] = [];
    for (let row = 0, y = 210; y < H + R; row++, y += R / 2) {
        let fills = '';
        let rings = '';
        for (let x = (row % 2 ? R : 0) - R * 2; x < W + R * 2; x += R * 2) {
            fills += circle(x, y, R) + ' ';
            rings += circle(x, y, R - 9) + ' ' + circle(x, y, R - 20) + ' ' + circle(x, y, R - 31) + ' ';
        }
        rows.push(
            <g key={row}>
                <path style={FF} d={fills} />
                <path style={stroke('back', 5)} d={rings} />
            </g>
        );
    }
    return {
        name: 'Seigaiha',
        blurb: 'Traditional wave scales with the rising sun behind.',
        back: <circle style={BF} cx={CX} cy={220} r={170} />,
        front: <>{rows}</>,
    };
})();

const japanFuji: TagVariant = (() => {
    const mountain =
        `M 150 ${H + 10} C 650 440 930 260 1130 96 L 1160 104 L 1200 90 L 1240 104 L 1270 96 ` +
        `C 1470 260 1750 440 2250 ${H + 10} Z`;
    const cap =
        'M 1130 96 L 1160 104 L 1200 90 L 1240 104 L 1270 96 C 1310 130 1345 160 1375 186 ' +
        'L 1340 200 L 1312 176 L 1284 214 L 1250 186 L 1214 222 L 1186 188 L 1150 216 L 1118 180 L 1084 204 L 1026 186 ' +
        'C 1058 160 1092 130 1130 96 Z';
    return {
        name: 'Mt. Fuji',
        blurb: 'Fuji with its snowcap in front of a setting sun.',
        back: (
            <>
                <circle style={BF} cx={CX} cy={150} r={130} />
                <path style={BF} d={wave(380, [[22, 900, 0.8], [10, 300, 0]])} />
            </>
        ),
        front: (
            <>
                <path style={FF} d={mountain} />
                <path style={BF} d={cap} />
            </>
        ),
    };
})();

const japanFocus: TagVariant = (() => {
    const r = rng(101);
    const cx = CX;
    const cy = H + 60;
    let d = '';
    for (let deg = 182; deg < 358; deg += 3 + r() * 3) {
        const a = (deg * Math.PI) / 180;
        const da = (0.6 + r() * 1.2) * (Math.PI / 180);
        const r1 = 330 + r() * 120;
        const r2 = 2200;
        d += `M ${n(cx + r1 * Math.cos(a))} ${n(cy + r1 * Math.sin(a))} L ${n(cx + r2 * Math.cos(a - da))} ${n(cy + r2 * Math.sin(a - da))} L ${n(cx + r2 * Math.cos(a + da))} ${n(cy + r2 * Math.sin(a + da))} Z `;
    }
    return {
        name: 'Focus lines',
        blurb: 'Manga speed lines bursting out of a rising sun.',
        back: <circle style={BF} cx={cx} cy={cy} r={300} />,
        front: <path style={FF} d={d} />,
    };
})();

// ---------- Education (light-blue) ----------

const eduBooks: TagVariant = (() => {
    const r = rng(71);
    const shelf = 440;
    let back = '';
    for (let x = -40; x < W + 40; ) {
        const w = 30 + r() * 40;
        back += `M ${n(x)} ${shelf} V ${n(shelf - 170 - r() * 110)} h ${n(w)} V ${shelf} Z `;
        x += w + 2;
    }
    let books = '';
    let bands = '';
    for (let x = -40; x < W + 40; ) {
        const w = 28 + r() * 42;
        const h = 90 + r() * 130;
        const top = shelf - h;
        if (r() > 0.93) {
            // a leaning book
            const lean = h * 0.5;
            books += `M ${n(x)} ${shelf} L ${n(x + lean)} ${n(shelf - h * 0.86)} l ${n(w * 0.9)} ${n(w * 0.45)} L ${n(x + w)} ${shelf} Z `;
            x += w + lean * 0.6;
            continue;
        }
        books += `M ${n(x)} ${shelf} V ${n(top)} h ${n(w)} V ${shelf} Z `;
        bands += `M ${n(x + 5)} ${n(top + 14)} h ${n(w - 10)} v 6 h ${n(-(w - 10))} Z M ${n(x + 5)} ${n(shelf - 26)} h ${n(w - 10)} v 6 h ${n(-(w - 10))} Z `;
        x += w + 3;
    }
    return {
        name: 'Bookshelf',
        blurb: 'Two rows of books on a long shelf.',
        back: (
            <>
                <path style={BF} d={back} />
                <rect style={BF} x={-60} y={shelf} width={W + 120} height={80} />
            </>
        ),
        front: (
            <>
                <path style={FF} d={books} />
                <path style={BF} d={bands} />
                <rect style={FF} x={-60} y={shelf} width={W + 120} height={22} />
            </>
        ),
    };
})();

const eduPencils: TagVariant = (() => {
    const r = rng(37);
    let bodies = '';
    let lines = '';
    for (let x = -30; x < W + 30; x += 58) {
        const tip = 130 + r() * 190;
        const sharpen = tip + 54;
        bodies += `M ${x} ${H + 10} V ${n(sharpen)} L ${x + 22} ${n(tip)} L ${x + 44} ${n(sharpen)} V ${H + 10} Z `;
        lines += `M ${x + 15} ${n(tip + 20)} L ${x + 22} ${n(tip)} L ${x + 29} ${n(tip + 20)} Z `; // graphite
        lines += `M ${x} ${n(sharpen)} q 7.3 -8 14.6 0 q 7.3 -8 14.6 0 q 7.3 -8 14.6 0 V ${n(sharpen + 6)} H ${x} Z `; // paint edge
        lines += `M ${x + 13} ${n(sharpen + 12)} h 4 V ${H + 10} h -4 Z M ${x + 27} ${n(sharpen + 12)} h 4 V ${H + 10} h -4 Z `; // facets
    }
    return {
        name: 'Pencils',
        blurb: 'A cup of freshly sharpened pencils.',
        back: <path style={BF} d={wave(270, [[24, 800, 0.2]])} />,
        front: (
            <>
                <path style={FF} d={bodies} />
                <path style={BF} d={lines} />
            </>
        ),
    };
})();

const eduCaps: TagVariant = (() => {
    const caps = scatter(83, 0, W, 170, 480, 140).map((p, i) => {
        const rot = (p.r() - 0.5) * 50;
        const s = 0.75 + p.r() * 0.45;
        return (
            <g key={i} transform={`translate(${n(p.x)} ${n(p.y)}) rotate(${n(rot)}) scale(${n(s)})`}>
                <path style={FF} d="M -28 6 V 28 Q 0 42 28 28 V 6 Z" />
                <path style={{ ...FF, stroke: 'var(--tb-back)', strokeWidth: 3, strokeLinejoin: 'round' }} d="M 0 -20 L 54 0 L 0 20 L -54 0 Z" />
                <path style={stroke('front', 3)} d="M 0 0 L 40 6 V 34" />
                <circle style={BF} cx={0} cy={0} r={4} />
                <rect style={FF} x={36} y={32} width={8} height={14} rx={2} />
            </g>
        );
    });
    return {
        name: 'Caps in the air',
        blurb: 'Graduation caps tossed over the quad.',
        back: <path style={BF} d={wave(240, [[30, 900, 0], [12, 380, 2]])} />,
        front: <>{caps}</>,
    };
})();

// ---------- Coding (blue) ----------

const codeEditor: TagVariant = (() => {
    const r = rng(97);
    let windows = '';
    let bars = '';
    let dots = '';
    for (let k = -2; k <= 2; k++) {
        const x0 = CX - 280 + k * 600;
        windows += `M ${x0} ${H + 20} V 176 a 16 16 0 0 1 16 -16 H ${x0 + 544} a 16 16 0 0 1 16 16 V ${H + 20} Z `;
        dots += circle(x0 + 26, 184, 7) + circle(x0 + 50, 184, 7) + circle(x0 + 74, 184, 7);
        let indent = 0;
        for (let y = 222; y < H; y += 30) {
            const roll = r();
            if (roll < 0.12) continue; // blank line
            if (roll > 0.75) indent = Math.min(4, indent + 1);
            else if (roll < 0.3) indent = Math.max(0, indent - 1);
            let x = x0 + 30 + indent * 32;
            const tokens = 1 + Math.floor(r() * 3);
            for (let t = 0; t < tokens && x < x0 + 500; t++) {
                const len = Math.min(40 + r() * 140, x0 + 530 - x);
                bars += `M ${n(x + 7)} ${y} h ${n(len - 14)} a 7 7 0 0 1 0 14 h ${n(-(len - 14))} a 7 7 0 0 1 0 -14 Z `;
                x += len + 12;
            }
        }
    }
    return {
        name: 'Editor windows',
        blurb: 'A row of code editors with indented lines.',
        back: <path style={BF} d={windows} />,
        front: <path style={FF} d={bars + dots} />,
    };
})();

const codeCircuit: TagVariant = (() => {
    const r = rng(43);
    let traces = '';
    const pads: React.ReactNode[] = [];
    let i = 0;
    for (let x = -20; x < W + 20; x += 34 + r() * 18, i++) {
        const y1 = 330 + r() * 120;
        const shift = (r() > 0.5 ? 1 : -1) * (20 + r() * 40);
        const y2 = Math.max(230, y1 - Math.abs(shift) - 30 - r() * 90);
        traces += `M ${n(x)} ${H + 10} V ${n(y1)} L ${n(x + shift)} ${n(y1 - Math.abs(shift))} V ${n(y2)} `;
        pads.push(<circle key={i} cx={n(x + shift)} cy={n(y2)} r={9} style={{ ...BF, stroke: 'var(--tb-front)', strokeWidth: 6 }} />);
    }
    // chamfered board edge
    const edge = `M -60 260 H 700 L 760 200 H 1640 L 1700 260 H ${W + 60}`;
    return {
        name: 'Circuit board',
        blurb: 'PCB traces with 45° bends ending in solder pads.',
        back: <path style={BF} d={toBottom(edge)} />,
        front: (
            <>
                <path style={stroke('front', 6)} d={traces} />
                {pads}
            </>
        ),
    };
})();

const codeGlyphs: TagVariant = (() => {
    const glyphs = ['{ }', '</>', '( )', ';', '=>', '[ ]', '&&', '#', '!=', '//'];
    const items = scatter(59, 40, W, 230, 500, 170).map((p, i) => (
        <text
            key={i}
            x={n(p.x)}
            y={n(p.y)}
            transform={`rotate(${n((p.r() - 0.5) * 30)} ${n(p.x)} ${n(p.y)})`}
            textAnchor="middle"
            style={{ ...FF, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace', fontWeight: 700, fontSize: n(70 + p.r() * 70) }}
        >
            {glyphs[i % glyphs.length]}
        </text>
    ));
    return {
        name: 'Syntax',
        blurb: 'Brackets, arrows and operators scattered like confetti.',
        back: <path style={BF} d={wave(220, [[22, 760, 0.7]])} />,
        front: <>{items}</>,
    };
})();

// ---------- Misc (none) ----------

const miscStripes: TagVariant = (() => {
    const slope = -0.16;
    const at = (x: number, off: number) => n(330 + slope * (x - CX) + off);
    const band = (off: number, w: number) =>
        `M -60 ${at(-60, off)} L ${W + 60} ${at(W + 60, off)} L ${W + 60} ${at(W + 60, off + w)} L -60 ${at(-60, off + w)} Z `;
    const d = band(30, 6) + band(60, 18) + band(96, 80) + band(196, 14) + band(226, 120) + band(366, 10);
    return {
        name: 'Stripes',
        blurb: 'Diagonal speed stripes, like a racing livery.',
        back: <path style={BF} d={`M -60 ${at(-60, -60)} L ${W + 60} ${at(W + 60, -60)} L ${W + 60} ${H + 10} L -60 ${H + 10} Z`} />,
        front: <path style={FF} d={d} />,
    };
})();

const miscBubbles: TagVariant = (() => {
    let d = '';
    scatter(7, 0, W, 170, 520, 120).forEach((p) => (d += circle(p.x, p.y, 14 + p.r() * 46) + ' '));
    return {
        name: 'Bubbles',
        blurb: 'Circles of every size floating up.',
        back: <path style={BF} d={wave(250, [[20, 700, 0], [10, 260, 1]])} />,
        front: <path style={FF} d={d} />,
    };
})();

const miscZigzag: TagVariant = (() => {
    const zig = (y: number, amp: number, period: number) => {
        let d = '';
        for (let x = -period, k = 0; x <= W + period; x += period / 2, k++) {
            d += `${d ? ' L' : 'M'} ${x} ${k % 2 ? y + amp : y - amp}`;
        }
        return d;
    };
    return {
        name: 'Zigzag',
        blurb: 'Chevron bands, simple and bold.',
        back: <path style={BF} d={toBottom(zig(230, 40, 160))} />,
        front: <path style={stroke('front', 30)} d={`${zig(340, 30, 160)} ${zig(440, 30, 160)}`} />,
    };
})();

// ---------- registry ----------

export const tagVariants: Record<Category, TagVariant[]> = {
    'MIT': [sandDunes, sandRipples, sandDome],
    'Urban Design': [urbanSkyline, urbanRowhouses, urbanTransit],
    'Video Games': [gamesPixelHills, gamesBlockStack, gamesSprites],
    'Math & Science': [mathWaves, mathArea, mathHex],
    'Climate': [climateHills, climateForest, climateLeaves],
    'Writing': [writingPaper, writingCursive, writingInk],
    'Movies': [moviesFilm, moviesPopcorn, moviesSpotlights],
    'Japan & Anime': [japanSeigaiha, japanFuji, japanFocus],
    'Education': [eduBooks, eduPencils, eduCaps],
    'Coding': [codeEditor, codeCircuit, codeGlyphs],
    'Misc': [miscStripes, miscBubbles, miscZigzag],
};

/**
 * The option each tag uses on real articles. Change these numbers (0, 1 or 2)
 * once you've picked favorites on /tag-backgrounds.
 */
export const chosenVariant: Record<Category, number> = {
    'MIT': 0,
    'Urban Design': 0,
    'Video Games': 0,
    'Math & Science': 0,
    'Climate': 0,
    'Writing': 0,
    'Movies': 0,
    'Japan & Anime': 0,
    'Education': 0,
    'Coding': 0,
    'Misc': 0,
};
