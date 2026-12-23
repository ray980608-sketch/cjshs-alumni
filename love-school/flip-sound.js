// ==========================================================================
// 電子書翻頁聲：用程式合成紙張摩擦的聲音，不需要音檔
// ==========================================================================
// FlipSound.play()   播一次翻頁聲（關閉時不出聲）
// FlipSound.toggle() 開／關，會記住訪客的選擇，回傳目前是否開啟
const FlipSound = (() => {
    const KEY = 'cjshs-flip-sound';
    const VOLUME = 0.5; // 0 到 1，覺得太大聲或太小聲就改這裡
    const Context = window.AudioContext || window.webkitAudioContext;
    let ctx = null;
    let sounds = [];
    let on = true;
    try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) { /* 存不了就用預設值 */ }

    // 以 t 秒為中心、前後寬度不同的一次起伏
    const swell = (t, center, rise, fall) => Math.exp(-(((t - center) / (t < center ? rise : fall)) ** 2));

    // 一張紙的聲音：掀起的沙沙聲、劃過空氣的唰聲、落下的輕響，再加一點紙的劈啪聲
    function makeSound() {
        const rate = ctx.sampleRate;
        const buffer = ctx.createBuffer(1, Math.round(rate * 0.7), rate);
        const data = buffer.getChannelData(0);
        const mid = 0.24 + Math.random() * 0.05;
        let low = 0, band = 0, soft = 0, thud = 0, crackle = 0, peak = 0;
        for (let i = 0; i < data.length; i++) {
            const t = i / rate;
            const noise = Math.random() * 2 - 1;
            const lift = 0.6 * swell(t, 0.05, 0.03, 0.06);
            const sweep = swell(t, mid, 0.1, 0.13);
            const land = swell(t, 0.52, 0.015, 0.05);

            // 帶通濾波：中心頻率隨翻頁先升後降
            const f = 2 * Math.sin(Math.PI * (800 + 1700 * sweep) / rate);
            low += f * band;
            band += f * (noise - low - 0.9 * band);

            soft += 0.5 * (band - soft); // 去掉太尖的高頻，才不會像嘶嘶聲

            thud += 0.05 * (noise - thud);
            if (Math.random() < 260 / rate) crackle = (Math.random() * 2 - 1) * (lift + sweep * 0.6);
            crackle *= Math.exp(-1 / (rate * 0.0006));

            data[i] = soft * (lift + sweep + land * 0.35) + thud * land * 1.6 + crackle * 0.5;
            data[i] *= Math.min(1, t / 0.005, (0.7 - t) / 0.03);
            peak = Math.max(peak, Math.abs(data[i]));
        }
        for (let i = 0; i < data.length; i++) data[i] /= peak;
        return buffer;
    }

    function prepare() {
        if (ctx || !Context) return;
        ctx = new Context();
        sounds = [makeSound(), makeSound(), makeSound()];
    }

    function start() {
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = sounds[Math.floor(Math.random() * sounds.length)];
        source.playbackRate.value = 0.92 + Math.random() * 0.16; // 每次略有不同，聽起來才自然
        gain.gain.value = VOLUME;
        source.connect(gain).connect(ctx.destination);
        source.start();
    }

    function play() {
        if (!on) return;
        prepare();
        if (!ctx) return;
        if (ctx.state === 'running') return start();
        // 瀏覽器要等訪客操作後才放行；拖太久就不補播
        const asked = Date.now();
        ctx.resume().then(() => { if (Date.now() - asked < 400) start(); }).catch(() => {});
    }

    function toggle() {
        on = !on;
        try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) { /* 同上 */ }
        return on;
    }

    // 訪客一碰頁面就先準備好，第一次翻頁才不會慢半拍
    ['pointerup', 'keydown'].forEach(type => document.addEventListener(type, () => {
        if (!on) return;
        prepare();
        if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    }, true));

    return { play, toggle, isOn: () => on };
})();
