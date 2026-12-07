import { Block, BlockType, Color } from '../types/game.types';
import { bomb, blocker, row, column, rc, scrambler, hourglass } from '../icons/gameIcons';

export function parseBlockColor(block: Block): string {
    switch (block.type) {
        case BlockType.BLOCK:
            switch (block.color) {
                case Color.RED: return 'bg-dv-red';
                case Color.BLUE: return 'bg-dv-blue';
                case Color.GREEN: return 'bg-dv-green';
                case Color.WHITE: return 'none';
                case Color.YELLOW: return "bg-dv-yellow";
                case Color.PURPLE: return 'bg-dv-purple';
            }
        case BlockType.BOMB:
            switch (block.color) {
                case Color.RED: return 'bg-dv-red';
                case Color.BLUE: return 'bg-dv-blue';
                case Color.GREEN: return 'bg-dv-green';
                case Color.WHITE: return 'none';
                case Color.YELLOW: return 'bg-dv-yellow';
                case Color.PURPLE: return 'bg-dv-purple';
                case Color.NONE: return 'bg-dv-silver';
            }
        case BlockType.RC: return 'bg-dv-sand';
        case BlockType.ROW: return 'bg-dv-sand';
        case BlockType.SCRAMBLER: return 'bg-dv-pink';
        case BlockType.GRAVITY: return 'bg-dv-pink';
        case BlockType.HOURGLASS: return 'bg-dv-teal';
        case BlockType.BLOCKER: return 'bg-dv-silver';
        default:
            return 'bg-dv-orange';
    }
}

export function parseBlockType(block: Block): React.JSX.Element | null {
    switch (block.type) {
        case BlockType.BOMB: return bomb;
        case BlockType.BLOCKER: return blocker;
        case BlockType.RC: return rc;
        case BlockType.ROW: return row;
        case BlockType.SCRAMBLER: return scrambler;
        case BlockType.HOURGLASS: return hourglass;
        case BlockType.GRAVITY: return column;
        default: return null;
    }
}

