export function shuffle<T>(items: T[]): T[] {
    for (let i = 0; i < items.length - 1; i++) {
        const j = Math.floor(Math.random() * (items.length - i)) + i;
        [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
}
