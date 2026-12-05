import { Grid } from '../game/Grid';

export function useCellInteractions(game: Grid, pos: [number, number]) {
    function goClear() {
        if (game.cache.has(game.index(pos))) {
            game.clear(pos[0], pos[1]);
        }
    }

    function setCache() {
        if (!game.cache.has(game.index(pos))) {
            game.createCache(pos[0], pos[1]);
            game.didUpdate();
        }
    }

    function deleteCache() {
        game.cache.clear();
        game.didUpdate();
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

