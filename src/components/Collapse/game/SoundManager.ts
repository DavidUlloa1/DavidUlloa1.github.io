import type useSound from 'use-sound';

export type Sound = ReturnType<typeof useSound>;

export class SoundManager {
    public muted: boolean;
    public classic: Sound | undefined;
    public block_fall: Sound | undefined;
    public hit_good: Sound | undefined;
    public hit_bad: Sound | undefined;
    public blocks_near_top: Sound | undefined;
    public trophy_earned: Sound | undefined;
    public next_block: Sound | undefined;
    public next_line: Sound | undefined;
    public bomb_explode: Sound | undefined;
    public row_bomb: Sound | undefined;
    public coin_earned: Sound | undefined;
    public switcher: Sound | undefined;
    public you_lose: Sound | undefined;

    constructor() {
        this.muted = true;
    }

    public playSound(sound: Sound | undefined, delay: number = 0) {
        if (!this.muted && sound != undefined) {
            if (delay > 0) {
                setTimeout(() => {
                    sound[0]();
                }, delay * 1000);
            } else {
                sound[0]();
            }
        }
    }
}

