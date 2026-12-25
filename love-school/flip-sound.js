// ==========================================================================
// 電子書翻頁聲：真實翻書的錄音，每次隨機播一段
// ==========================================================================
// 錄音來源：Voltiment555「book flip sounds」，CC0（可自由使用）
// https://opengameart.org/content/book-flip-sounds
//
// FlipSound.play()   播一次翻頁聲（關閉時不出聲）
// FlipSound.toggle() 開／關，會記住訪客的選擇，回傳目前是否開啟
const FlipSound = (() => {
    const KEY = 'cjshs-flip-sound';
    const VOLUME = 0.8; // 0 到 1，覺得太大聲或太小聲就改這裡
    const FILES = [1, 2, 3, 4].map(n => `../audio/page-turn-${n}.wav`);
    const Context = window.AudioContext || window.webkitAudioContext;
    let ctx = null;
    let files = null;
    let sounds = [];
    let last = -1;
    let on = true;
    try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) { /* 存不了就用預設值 */ }

    // 先下載音檔；下載失敗的那段就略過
    function load() {
        if (!files) files = FILES.map(url => fetch(url).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null));
    }

    function prepare() {
        load();
        if (ctx || !Context) return;
        ctx = new Context();
        files.forEach(file => file.then(data => {
            if (data) ctx.decodeAudioData(data, sound => sounds.push(sound), () => {});
        }));
    }

    // 隨機挑一段，不連續重複同一段
    function pick(count) {
        let n = Math.floor(Math.random() * count);
        if (n === last) n = (n + 1) % count;
        return last = n;
    }

    function start() {
        if (!sounds.length) return;
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = sounds[pick(sounds.length)];
        source.playbackRate.value = 0.95 + Math.random() * 0.1; // 每次略有不同，聽起來才自然
        gain.gain.value = VOLUME * (0.85 + Math.random() * 0.15);
        source.connect(gain).connect(ctx.destination);
        source.start();
    }

    // 直接點兩下開啟網頁（file://）時不能用 fetch，改用一般播放
    function playFile() {
        const audio = new Audio(FILES[pick(FILES.length)]);
        audio.volume = VOLUME;
        audio.play().catch(() => {});
    }

    function play() {
        if (!on) return;
        if (location.protocol === 'file:') return playFile();
        prepare();
        if (!ctx) return;
        if (ctx.state === 'running' && sounds.length) return start();
        // 瀏覽器要等訪客操作後才放行，音檔也可能還在下載；拖太久就不補播
        const asked = Date.now();
        Promise.all([ctx.resume(), Promise.race(files)])
            .then(() => setTimeout(() => { if (Date.now() - asked < 400) start(); }, 30))
            .catch(() => {});
    }

    function toggle() {
        on = !on;
        try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) { /* 同上 */ }
        return on;
    }

    if (location.protocol !== 'file:') {
        if (on) load();
        // 訪客一碰頁面就先準備好，第一次翻頁才不會慢半拍
        ['pointerup', 'keydown'].forEach(type => document.addEventListener(type, () => {
            if (!on) return;
            prepare();
            if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
        }, true));
    }

    return { play, toggle, isOn: () => on };
})();
