export enum BlockType {
    BLOCK,
    BOMB,
    ROW,
    RC,
    BLOCKER,
    SCRAMBLER,
}

export enum Color {
    RED,
    BLUE,
    GREEN,
    WHITE,
    YELLOW,
    PURPLE,
    NONE
}

export interface Block {
    type: BlockType;
    color: Color;
}

