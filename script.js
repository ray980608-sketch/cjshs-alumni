// ==========================================================================
// 長榮校友辦公室 - 全站共用腳本
// ==========================================================================

// script.js 放在網站根目錄，用它自己的位置推算根目錄網址，
// 不論頁面在根目錄、子資料夾、本機或 GitHub Pages 都能正確定位。
const SITE_ROOT = new URL('./', document.currentScript.src);

// ==========================================================================
// 1. 共用 Header / Footer 載入器
// ==========================================================================
// header.html / footer.html 裡的路徑以「../」開頭（以子資料夾頁面為基準），
// 載入後一律改寫成從網站根目錄出發的絕對網址。
function fixPartialPaths(container) {
    container.querySelectorAll('[href], [src]').forEach(el => {
        ['href', 'src'].forEach(attr => {
            const val = el.getAttribute(attr);
            if (val && val.startsWith('../')) {
                el.setAttribute(attr, new URL(val.replace(/^(\.\.\/)+/, ''), SITE_ROOT).href);
            }
        });
    });
}

function loadPartial(containerId, fileName, onLoaded) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // no-cache：每次都向伺服器確認有沒有新版（沒變就只回一個很小的回應），
    // 改了 header.html / footer.html 上傳後，訪客馬上就看得到
    fetch(new URL(fileName, SITE_ROOT), { cache: 'no-cache' })
        .then(response => {
            if (!response.ok) throw new Error(`${fileName} 載入失敗`);
            return response.text();
        })
        .then(html => {
            container.innerHTML = html;
            fixPartialPaths(container);
            if (onLoaded) onLoaded();
        })
        .catch(err => console.warn(err));
}

// ==========================================================================
// 2. 手機版導覽列：點擊大項摺疊展開
// ==========================================================================
function handleMobileDropdown(e) {
    e.preventDefault();
    e.stopPropagation();

    const nextMenu = this.nextElementSibling;
    if (nextMenu) nextMenu.classList.toggle('active');
}

function initMobileMenu() {
    if (window.innerWidth > 992) return;

    document.querySelectorAll('.dropdown-toggle, .nested-toggle').forEach(toggle => {
        // 同一個函式重複 add 不會重複觸發，先 remove 只是保險
        toggle.removeEventListener('click', handleMobileDropdown);
        toggle.addEventListener('click', handleMobileDropdown);
    });
}

// ==========================================================================
// 3. 首頁最新消息渲染（資料來源：news-data.js）
// ==========================================================================
function renderIndexNews() {
    const newsContainer = document.getElementById('index-news-container');
    if (!newsContainer || typeof newsData === 'undefined') return;

    newsContainer.innerHTML = newsData.map(item => {
        // 擷取前 50 個字，超過則加上省略號
        const cleanText = item.fullContent.replace(/<[^>]*>?/gm, '').trim();
        const shortExcerpt = cleanText.length > 50 ? cleanText.substring(0, 50) + '...' : cleanText;

        const goldClass = item.isGold ? 'gold-border' : '';
        const posterBadge = item.posterUrl ? '<span class="poster-tag">📌 附宣傳海報</span>' : '';

        return `
            <article class="news-custom-card ${goldClass}">
                <div class="news-card-img-box">
                    <img src="${item.imgUrl}" alt="${item.title}" class="news-card-img">
                </div>
                <div class="news-card-inner">
                    <span class="news-card-meta">${item.date} · ${item.category} ${posterBadge}</span>
                    <h3 class="news-card-heading">${item.title}</h3>
                    <p class="news-card-paragraph">${shortExcerpt}</p>
                    <a href="${item.detailUrl}" class="news-card-btn">閱讀全文 ➔</a>
                </div>
            </article>
        `;
    }).join('');
}

// ==========================================================================
// 4. 長中人文：故事分類篩選
// ==========================================================================
function initStoryFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const storyItems = document.querySelectorAll('.story-item');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const selectedCategory = button.getAttribute('data-category');
            storyItems.forEach(item => {
                const match = selectedCategory === 'all' || item.getAttribute('data-category') === selectedCategory;
                item.style.display = match ? 'flex' : 'none';
            });
        });
    });
}

// ==========================================================================
// 5. 背景音樂（左下角小按鈕，預設不播放，由訪客自行開啟）
// ==========================================================================
// 換頁時記住「有沒有在播、播到第幾秒」，下一頁從同一秒接著播。
// 只存在 sessionStorage：關掉分頁後再來，會回到預設的不播放。
const MUSIC_FILE = 'audio/重補修_校歌.m4a';
const MUSIC_KEY = 'cjshs-bg-music';

function readMusicState() {
    try {
        return JSON.parse(sessionStorage.getItem(MUSIC_KEY)) || { playing: false, time: 0 };
    } catch (e) {
        return { playing: false, time: 0 };
    }
}

function saveMusicState(state) {
    try {
        sessionStorage.setItem(MUSIC_KEY, JSON.stringify(state));
    } catch (e) { /* 無痕模式等情況存不了就算了 */ }
}

function initBackgroundMusic() {
    // 校歌頁自己有播放器，就共用同一個，避免兩邊同時出聲
    let audio = document.getElementById('anthem-audio');
    if (!audio) {
        audio = new Audio(new URL(MUSIC_FILE, SITE_ROOT).href);
        audio.preload = 'none';
    }
    audio.loop = true;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'music-toggle';
    btn.innerHTML = `
        <svg class="music-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 17.5a2.5 2.5 0 1 1-2.5-2.5c.53 0 1.02.16 1.5.42V5l11-2v12.5a2.5 2.5 0 1 1-2.5-2.5c.53 0 1.02.16 1.5.42V7.3l-9 1.64v8.56z"/>
        </svg>
        <span class="music-bars" aria-hidden="true"><i></i><i></i><i></i></span>`;
    document.body.appendChild(btn);

    const state = readMusicState();

    function render() {
        const on = !audio.paused;
        btn.classList.toggle('is-playing', on);
        btn.setAttribute('aria-pressed', on);
        btn.setAttribute('aria-label', on ? '暫停校歌' : '播放校歌');
        btn.title = on ? '暫停校歌' : '播放校歌';
    }

    function remember() {
        saveMusicState({ playing: !audio.paused, time: audio.currentTime || 0 });
    }

    // 瀏覽器擋下自動播放時：等訪客在頁面上任意點一下再接著播
    function resumeOnFirstInteraction() {
        const resume = () => {
            document.removeEventListener('pointerdown', resume, true);
            document.removeEventListener('keydown', resume, true);
            if (readMusicState().playing && audio.paused) audio.play().catch(() => {});
        };
        document.addEventListener('pointerdown', resume, true);
        document.addEventListener('keydown', resume, true);
    }

    btn.addEventListener('click', () => {
        if (audio.paused) {
            audio.play().catch(() => {});
        } else {
            audio.pause();
        }
    });

    audio.addEventListener('play', () => { render(); remember(); });
    // 離開頁面時瀏覽器也可能觸發 pause，那不算訪客按下暫停
    let leaving = false;
    audio.addEventListener('pause', () => { render(); if (!leaving) remember(); });
    window.addEventListener('pageshow', () => { leaving = false; });

    let lastSaved = 0;
    audio.addEventListener('timeupdate', () => {
        const now = Date.now();
        if (now - lastSaved > 1000) { lastSaved = now; remember(); }
    });

    // 離開頁面前記下最後的播放秒數
    window.addEventListener('pagehide', () => {
        if (!audio.paused) remember();
        leaving = true;
    });

    // 上一頁的狀態是「播放中」→ 從同一秒接著播
    if (state.playing) {
        audio.preload = 'auto';
        audio.currentTime = state.time || 0;
        audio.play().catch(() => {
            saveMusicState({ playing: true, time: state.time || 0 });
            resumeOnFirstInteraction();
        });
    }

    render();
}

// ==========================================================================
// 6. 中文換行：只在詞和詞之間換行，不把「校長」拆成「校／長」
// ==========================================================================
// 瀏覽器預設任何兩個中文字之間都能換行。這裡先請瀏覽器斷詞，在詞的交界放 <wbr>
// （可以換行的位置），再用 keep-all 禁止其他地方換行。舊瀏覽器不支援就維持原樣。

// 不能拆開的專有名詞。瀏覽器斷錯的詞，加在這裡就好
const KEEP_WORDS = [
    '長榮中學', '長榮大學', '長榮人', '長榮', '長中', '校友辦公室', '校友會', '校友服務', '傑出校友',
    '芳名錄', '名錄', '名單', '人物誌', '電子書', '新樓醫院', '長老教會', '禮拜堂', '校牧室', '榮華館', '星火計畫',
    '認獻計劃', '家長會', '理監事', '監理事', '執行長', '總幹事', '同學會', '園遊會', '運動週', '聯誼會', '校歌',
    '學弟妹', '學長姐', '生態圈', '引路人', '大事記', '三十多年', '十萬圓', '萬能校長', '加藤長太郎', '府城', '臺南', '台南', '台灣', '臺灣', '甲子園',
    '高師大', '萬校長', '版型', '量身打造', '豬頭皮', '拉赫曼尼諾夫', '鳳飛飛', '賴和',
    '蕭泰然', '林茂生', '萬榮華', '鄧秋松', '余饒理', '蘇進安', '許德勝', '趙天慈', '戴明福', '周慶淵', '蕭茂卿',
    '郭泰源', '王金河', '張邱東松', '郭芝苑', '高育仁', '蘇南成', '許達然', '朱約信', '洪南海', '林明徳', '甘為霖', '賣肉粽', '燒肉粽'
];
const KEEP_PATTERN = new RegExp(`(${[...KEEP_WORDS].sort((a, b) => b.length - a.length).join('|')})`);
const HAN = /^\p{Script=Han}+$/u;
const LEADING_CHARS = '在把被將從對向跟和與及或為以由讓請到於再也都就還不沒很最更每各第這那一二三四五六七八九十兩幾本該';

function splitWords(text, segmenter) {
    const words = text.split(KEEP_PATTERN).flatMap((part, i) =>
        i % 2 ? [part] : Array.from(segmenter.segment(part), s => s.segment));

    // 單獨一個字會黏著前後的詞：「在、把、不…」跟後面，其他（的、了、裡…）跟前面
    const chunks = [];
    let glueNext = false;
    words.forEach(word => {
        const isWord = /^[\p{L}\p{N}]/u.test(word);
        const last = chunks.length - 1;
        const isTail = word.length === 1 && HAN.test(word) && !LEADING_CHARS.includes(word)
            && last >= 0 && /\p{Script=Han}$/u.test(chunks[last]) && chunks[last].length < 6;

        if (last >= 0 && isWord && (glueNext || isTail)) chunks[last] += word;
        else chunks.push(word);
        glueNext = isWord && (/^\d+$/.test(word) || (word.length === 1 && LEADING_CHARS.includes(word)));
    });
    return chunks;
}

function initWordWrap() {
    if (!('Segmenter' in Intl)) return;

    const segmenter = new Intl.Segmenter('zh-Hant', { granularity: 'word' });
    const done = new WeakSet();
    const canBreak = (a, b) => /[\p{L}\p{N}]$/u.test(a) && /^[\p{L}\p{N}]/u.test(b);

    function wrapWords(root) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const texts = [];
        while (walker.nextNode()) texts.push(walker.currentNode);

        texts.forEach(node => {
            if (done.has(node) || !/\p{Script=Han}{2}/u.test(node.data)) return;
            if (node.parentElement.closest('script, style, svg, textarea, select, title')) return;

            const pieces = document.createDocumentFragment();
            let buffer = '';
            const flush = () => {
                const piece = document.createTextNode(buffer);
                done.add(piece);
                pieces.append(piece);
            };
            splitWords(node.data, segmenter).forEach(chunk => {
                if (buffer && canBreak(buffer, chunk)) {
                    flush();
                    pieces.append(document.createElement('wbr'));
                    buffer = '';
                }
                buffer += chunk;
            });
            flush();
            node.replaceWith(pieces);
        });
    }

    const style = document.createElement('style');
    style.textContent = `
        body, body * { word-break: keep-all !important; overflow-wrap: anywhere !important; }
        h1, h2, h3, h4 { text-wrap: balance; }
        p, li { text-wrap: pretty; }`;
    document.head.append(style);

    wrapWords(document.body);
    // 導覽列、頁尾、最新消息等後來才放進頁面的文字
    new MutationObserver(changes => changes.forEach(change =>
        change.addedNodes.forEach(node => {
            if (node.nodeType === Node.ELEMENT_NODE && node.isConnected) wrapWords(node);
            else if (node.nodeType === Node.TEXT_NODE && node.isConnected && !done.has(node)) wrapWords(node.parentElement);
        })
    )).observe(document.body, { childList: true, subtree: true });
}

// ==========================================================================
// 啟動
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    loadPartial('site-header-container', 'header.html', initMobileMenu);
    loadPartial('site-footer-container', 'footer.html');

    initMobileMenu(); // 首頁的導覽列直接寫在 index.html 內
    renderIndexNews();
    initStoryFilter();
    initBackgroundMusic();
    initWordWrap();
});

// 從電腦版切換到手機寬度時，補綁定手機選單
window.addEventListener('resize', initMobileMenu);
