import { Block, BlockType, Color } from '../types/game.types';

export const Blocks = {
    RED: {type: BlockType.BLOCK, color: Color.RED} as Block,
    BLUE: {type: BlockType.BLOCK, color: Color.BLUE} as Block,
    GREEN: {type: BlockType.BLOCK, color: Color.GREEN} as Block,
    WHITE: {type: BlockType.BLOCK, color: Color.WHITE} as Block,
    YELLOW: {type: BlockType.BLOCK, color: Color.YELLOW} as Block,
    PURPLE: {type: BlockType.BLOCK, color: Color.PURPLE} as Block,
    
    RED_BOMB: {type: BlockType.BOMB, color: Color.RED} as Block,
    BLUE_BOMB: {type: BlockType.BOMB, color: Color.BLUE} as Block,
    GREEN_BOMB: {type: BlockType.BOMB, color: Color.GREEN} as Block,
    WHITE_BOMB: {type: BlockType.BOMB, color: Color.WHITE} as Block,
    YELLOW_BOMB: {type: BlockType.BOMB, color: Color.YELLOW} as Block,
    PURPLE_BOMB: {type: BlockType.BOMB, color: Color.PURPLE} as Block,

    SUPER_BOMB: {type: BlockType.BOMB, color: Color.NONE} as Block,
    ROW_BOMB: {type: BlockType.ROW, color: Color.NONE} as Block,
    RC_BOMB: {type: BlockType.RC, color: Color.NONE} as Block,
    BLOCKER: {type: BlockType.BLOCKER, color: Color.NONE} as Block,
    SCRAMBLER: {type: BlockType.SCRAMBLER, color: Color.NONE} as Block,
    HOURGLASS: {type: BlockType.HOURGLASS, color: Color.NONE} as Block,
    GRAVITY_BOMB: {type: BlockType.GRAVITY, color: Color.NONE} as Block
} as const;


export const COLOR_BLOCKS: Record<number, Block> = {
    [Color.RED]: Blocks.RED,
    [Color.BLUE]: Blocks.BLUE,
    [Color.GREEN]: Blocks.GREEN,
    [Color.WHITE]: Blocks.WHITE,
    [Color.YELLOW]: Blocks.YELLOW,
    [Color.PURPLE]: Blocks.PURPLE,
};

export const COLOR_BOMBS: Record<number, Block> = {
    [Color.RED]: Blocks.RED_BOMB,
    [Color.BLUE]: Blocks.BLUE_BOMB,
    [Color.GREEN]: Blocks.GREEN_BOMB,
    [Color.WHITE]: Blocks.WHITE_BOMB,
    [Color.YELLOW]: Blocks.YELLOW_BOMB,
    [Color.PURPLE]: Blocks.PURPLE_BOMB,
};
