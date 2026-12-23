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
// 啟動
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    loadPartial('site-header-container', 'header.html', initMobileMenu);
    loadPartial('site-footer-container', 'footer.html');

    initMobileMenu(); // 首頁的導覽列直接寫在 index.html 內
    renderIndexNews();
    initStoryFilter();
    initBackgroundMusic();
});

// 從電腦版切換到手機寬度時，補綁定手機選單
window.addEventListener('resize', initMobileMenu);
