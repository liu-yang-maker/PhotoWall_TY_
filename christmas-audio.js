/*
 * christmas-audio.js
 * 混合音频引擎：
 * - 背景音乐：复用 music/music1.mp3（平滑淡入淡出）
 * - 环境白噪音：Web Audio API 实时合成壁炉劈啪声 + 窗外轻柔风雪声
 * - 离散互动音效：圣诞树八音盒、开礼物盒叮咚、壁炉添柴、猫咪铃铛/呼噜、台灯开关、翻看照片
 */

export function createAudioEngine(audioEl) {
    let ctx = null;
    let ambientRunning = false;
    let bgmPlaying = false;
    let ambGain = null;
    let crackleTimer = null;

    function ensureCtx() {
        if (!ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;
            ctx = new AudioCtx();
        }
        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }
        return ctx;
    }

    function createNoiseBuffer(c, seconds = 2) {
        const len = c.sampleRate * seconds;
        const buf = c.createBuffer(1, len, c.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        return buf;
    }

    function startAmbient() {
        const c = ensureCtx();
        if (!c || ambientRunning) return;
        ambientRunning = true;

        ambGain = c.createGain();
        ambGain.gain.setValueAtTime(0.001, c.currentTime);
        ambGain.gain.linearRampToValueAtTime(0.24, c.currentTime + 1.2);
        ambGain.connect(c.destination);

        const noiseBuf = createNoiseBuffer(c, 3);

        // 1. 壁炉低频暖流声
        const fireSrc = c.createBufferSource();
        fireSrc.buffer = noiseBuf;
        fireSrc.loop = true;
        const fireFilter = c.createBiquadFilter();
        fireFilter.type = 'lowpass';
        fireFilter.frequency.value = 180;
        const fireGain = c.createGain();
        fireGain.gain.value = 0.55;
        fireSrc.connect(fireFilter).connect(fireGain).connect(ambGain);
        fireSrc.start();

        // 2. 窗外轻柔风雪声
        const windSrc = c.createBufferSource();
        windSrc.buffer = noiseBuf;
        windSrc.loop = true;
        const windFilter = c.createBiquadFilter();
        windFilter.type = 'bandpass';
        windFilter.frequency.value = 520;
        windFilter.Q.value = 1.6;
        const windGain = c.createGain();
        windGain.gain.value = 0.14;
        windSrc.connect(windFilter).connect(windGain).connect(ambGain);
        windSrc.start();

        ambGain._sources = [fireSrc, windSrc];

        // 3. 偶发壁炉火星脆响
        const scheduleCrackle = () => {
            if (!ambientRunning || !ctx) return;
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(900 + Math.random() * 1400, now);
            osc.frequency.exponentialRampToValueAtTime(120, now + 0.035);
            g.gain.setValueAtTime(0.05 + Math.random() * 0.06, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
            osc.connect(g).connect(ambGain);
            osc.start(now);
            osc.stop(now + 0.045);
            crackleTimer = setTimeout(scheduleCrackle, 280 + Math.random() * 1100);
        };
        scheduleCrackle();
    }

    function stopAmbient() {
        ambientRunning = false;
        if (crackleTimer) {
            clearTimeout(crackleTimer);
            crackleTimer = null;
        }
        if (ambGain && ctx) {
            const g = ambGain;
            ambGain = null;
            g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
            setTimeout(() => {
                g._sources?.forEach((s) => { try { s.stop(); } catch (_) {} });
                try { g.disconnect(); } catch (_) {}
            }, 400);
        }
    }

    function toggleAmbient() {
        if (ambientRunning) stopAmbient();
        else startAmbient();
        return ambientRunning;
    }

    async function toggleBgm() {
        if (!audioEl) return false;
        if (bgmPlaying) {
            audioEl.pause();
            bgmPlaying = false;
        } else {
            audioEl.volume = 0.36;
            try {
                await audioEl.play();
                bgmPlaying = true;
            } catch (err) {
                console.warn('[christmas-audio] BGM play blocked:', err);
                bgmPlaying = false;
            }
        }
        return bgmPlaying;
    }

    // ---------- 离散互动音效 ----------
    function playTone(freq, duration = 0.35, type = 'sine', vol = 0.08, delay = 0) {
        const c = ensureCtx();
        if (!c) return;
        const now = c.currentTime + delay;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(vol, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(g).connect(c.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
    }

    function playChime() {
        // 温暖圣诞八音盒分解和弦（C5 - E5 - G5 - B5）
        [523.25, 659.25, 783.99, 987.77].forEach((f, i) => {
            playTone(f, 0.55, 'sine', 0.06, i * 0.075);
        });
    }

    function playGift() {
        [587.33, 739.99, 880, 1174.66].forEach((f, i) => {
            playTone(f, 0.6, 'triangle', 0.065, i * 0.08);
        });
    }

    function playBell() {
        playTone(1567.98, 0.38, 'sine', 0.055, 0);
        playTone(2093.0, 0.28, 'sine', 0.04, 0.05);
    }

    function playCatPurr(hasBell = false) {
        if (hasBell) playBell();
        playTone(132, 0.42, 'triangle', 0.05, 0.02);
        playTone(148, 0.36, 'sine', 0.04, 0.14);
    }

    function playFireBoost() {
        playTone(180, 0.25, 'sawtooth', 0.03, 0);
        playTone(620, 0.09, 'triangle', 0.045, 0.06);
        playTone(940, 0.08, 'triangle', 0.04, 0.13);
    }

    function playSwitch() {
        playTone(420, 0.06, 'square', 0.03, 0);
        playTone(640, 0.08, 'sine', 0.035, 0.04);
    }

    function playPaper() {
        playTone(320, 0.09, 'triangle', 0.028, 0);
        playTone(480, 0.07, 'sine', 0.024, 0.04);
    }

    function playDoor() {
        playTone(150, 0.28, 'triangle', 0.055, 0);
        playTone(220, 0.22, 'sine', 0.04, 0.08);
        playTone(660, 0.35, 'sine', 0.035, 0.16);
    }

    function playTechSwitch() {
        playTone(540, 0.09, 'sine', 0.045, 0);
        playTone(810, 0.12, 'triangle', 0.04, 0.055);
    }

    function playFootstep(isStair = false) {
        const base = isStair ? 165 + Math.random() * 25 : 115 + Math.random() * 20;
        playTone(base, 0.075, 'triangle', isStair ? 0.048 : 0.036, 0);
        playTone(base * 1.9, 0.04, 'sine', 0.018, 0.015);
    }

    function playDoorbell() {
        playTone(880, 0.55, 'sine', 0.065, 0);
        playTone(659.25, 0.72, 'sine', 0.065, 0.24);
    }

    function playSip() {
        playTone(340, 0.12, 'sine', 0.035, 0);
        playTone(520, 0.18, 'sine', 0.03, 0.08);
    }

    function playCanOpen() {
        playTone(1150, 0.06, 'sawtooth', 0.03, 0);
        playTone(720, 0.1, 'triangle', 0.04, 0.05);
        playBell();
    }

    function playPower(on = true) {
        if (on) {
            playTone(330, 0.14, 'sine', 0.045, 0);
            playTone(493.88, 0.16, 'sine', 0.045, 0.08);
            playTone(659.25, 0.24, 'triangle', 0.045, 0.16);
        } else {
            playTone(587.33, 0.14, 'sine', 0.04, 0);
            playTone(392, 0.22, 'triangle', 0.04, 0.1);
        }
    }

    return {
        toggleBgm,
        toggleAmbient,
        isBgmPlaying: () => bgmPlaying,
        isAmbientRunning: () => ambientRunning,
        playChime,
        playGift,
        playBell,
        playCatPurr,
        playFireBoost,
        playSwitch,
        playPaper,
        playDoor,
        playTechSwitch,
        playFootstep,
        playDoorbell,
        playSip,
        playCanOpen,
        playPower
    };
}
