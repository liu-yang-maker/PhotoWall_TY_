/*
 * christmas-props.js
 * 统一聚合 1F（玄关 + 客厅 + 猫房）与 2F（主卧 + 双人科研书房 + 双人连坐电竞房）家具与机关
 */
import { createProps1F } from './christmas-props-1f.js';
import { createProps2F } from './christmas-props-2f.js';

export function createProps(scene, opts = {}) {
    const f1 = createProps1F(scene, opts);
    const f2 = createProps2F(scene, opts);

    return {
        interactives: [...f1.interactives, ...f2.interactives],
        update(dt, elapsed) {
            const isSleep = f2.getSleepMood();
            f1.update(dt, elapsed, isSleep);
            f2.update(dt, elapsed);
        },
        setSleepMood: f2.setSleepMood,
        getSleepMood: f2.getSleepMood,
        setGamingPhotoTexture: f2.setGamingPhotoTexture
    };
}

