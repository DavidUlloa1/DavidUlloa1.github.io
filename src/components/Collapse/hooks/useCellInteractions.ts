import { Game } from '../game/Game';

export function useCellInteractions(game: Game, key: number) {
    function goClear() {
        game.clear(key);
    }

    function setCache() {
        if (!game.cache.has(key)) {
            game.hover(key);
        }
    }

    function deleteCache() {
        game.unhover();
    }

    function checkChange() {
        if (game.cache.size == 0) {
            setCache();
        }
    }

    return {
        goClear,
        setCache,
        deleteCache,
        checkChange
    };
}
