import type { CSSProperties } from 'react';

// Two-pane colors for each tag, per site mode.
//
// Article text sits on its own solid window (see ArticleWindow), so these no
// longer have to be dim enough to read text over. Light mode uses the tag color
// for the front pane and a paler tint behind it. Dark mode uses the tag color
// at 82% (front) and 42% (back) over the dark page background, so it stays
// close to the original color without glaring.

export type PanePair = { back: string; front: string };
export type TagPalette = { light: PanePair; dark: PanePair };

export const tagPalettes: Record<DavidColor, TagPalette> = {
    'gold':       { light: { back: '#f7da69', front: '#ebbb00' }, dark: { back: '#7c6a25', front: '#d6b229' } },
    'yellow':     { light: { back: '#f7da69', front: '#ebbb00' }, dark: { back: '#7c7854', front: '#d6cd85' } },
    'pink':       { light: { back: '#fcceee', front: '#fea4e3' }, dark: { back: '#7c5572', front: '#d68ac0' } },
    'light-blue': { light: { back: '#9ae7fa', front: '#1bd1ff' }, dark: { back: '#11677e', front: '#05add7' } },
    'orange':     { light: { back: '#fad69c', front: '#ffb236' }, dark: { back: '#7c5a24', front: '#d69328' } },
    'green':      { light: { back: '#b1e9b5', front: '#5fd969' }, dark: { back: '#47704c', front: '#6fbe76' } },
    'purple':     { light: { back: '#e8d5f1', front: '#d8b4e9' }, dark: { back: '#675471', front: '#ad88bf' } },
    'red':        { light: { back: '#fdd1d1', front: '#ffabab' }, dark: { back: '#7c494a', front: '#d67272' } },
    'silver':     { light: { back: '#d8dce0', front: '#bac2cb' }, dark: { back: '#555b64', front: '#8b96a5' } },
    'blue':       { light: { back: '#d2dafd', front: '#afbeff' }, dark: { back: '#4d567e', front: '#7a8bd7' } },
    'sand':       { light: { back: '#e7dbb9', front: '#d9bf7a' }, dark: { back: '#6c644e', front: '#b7a679' } },
    'none':       { light: { back: '#dbdbdb', front: '#c1c1c1' }, dark: { back: '#525253', front: '#848484' } },
};

export function paletteVars(color: DavidColor): CSSProperties {
    const p = tagPalettes[color];
    return {
        '--tb-back-l': p.light.back,
        '--tb-front-l': p.light.front,
        '--tb-back-d': p.dark.back,
        '--tb-front-d': p.dark.front,
    } as CSSProperties;
}
