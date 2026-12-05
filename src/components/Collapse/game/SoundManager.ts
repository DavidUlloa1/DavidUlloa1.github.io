export class SoundManager {
    public muted: boolean;
    public classic: any;
    public block_fall: any;
    public hit_good: any;
    public hit_bad: any;
    public blocks_near_top: any;
    public trophy_earned: any;
    public next_block: any;
    public next_line: any;
    public bomb_explode: any;
    public row_bomb: any;
    public coin_earned: any;
    public switcher: any;
    public you_lose: any;

    constructor() {
        this.muted = true;
    }

    public playSound(sound: any, delay: number = 0) {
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

