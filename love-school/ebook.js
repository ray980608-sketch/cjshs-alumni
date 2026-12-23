// ==========================================================================
// 電子書閱讀器：古蹟認獻計劃、母校長榮
// ==========================================================================
// 每本書的內頁圖片放在 images/ebook/<代號>/01.webp、02.webp ……
// 要新增一本書：放好圖片，在 BOOKS 加一筆，再到想放的頁面加連結 ebook.html?book=<代號>。
// back 是左上角「返回」的去處，沒寫就回古蹟認獻計劃。
// chapters 的數字是「第幾張圖」，不是內頁下方印的頁碼。
const BOOKS = {
    pastor: {
        title: '校長公館—校牧室',
        pages: 24,
        pdf: 'https://drive.google.com/file/d/1KPLpOR37qcYTdRyFPWkr2DxDkBZLUHfU/view?usp=sharing',
        chapters: [['封面', 1], ['目錄', 2], ['壹、歷史沿革', 3], ['貳、建築構造', 4], ['參、建築工藝', 11], ['肆、災損與修繕紀錄', 12], ['伍、計畫緣起', 16], ['陸、計畫宗旨', 22], ['柒、認獻方式與金額', 23], ['拾壹、認獻款項資訊', 24]]
    },
    chapel: {
        title: '長榮禮拜堂',
        pages: 49,
        pdf: 'https://drive.google.com/file/d/1F-v-uTK2tHyVZx8faV_NLFTClP8B80bT/view?usp=sharing',
        chapters: [['封面', 1], ['目錄', 2], ['壹、歷史沿革', 4], ['貳、建築構造', 6], ['參、建築工藝', 14], ['肆、災損與修繕紀錄', 15], ['伍、計畫緣起', 24], ['陸、計畫宗旨', 26], ['柒、認獻方式與款項資訊', 27], ['拾貳、聯絡方式', 28], ['拾參、照片集', 29]]
    },
    ronghua: {
        title: '榮華館',
        pages: 4,
        pdf: 'https://drive.google.com/file/d/1Bu2_Ax2XNG2HqkCRA1Gfrs_S5_0LokSJ/view?usp=sharing',
        chapters: [['封面', 1], ['計畫緣起', 2], ['認獻方式與款項資訊', 4]]
    },
    magazine: {
        title: '母校長榮 創刊號',
        pages: 36,
        pdf: '../images/ebook/magazine/magazine.pdf',
        back: ['../books.html', '母校長榮'],
        chapters: [['封面', 1], ['編輯室的話、目錄', 2], ['1885 舊樓裡的第一堂課', 4], ['1914 萬校長來了', 7], ['1934 風暴中的校門', 13], ['1973 踮起腳尖的人', 16], ['1993 等了三十多年的大學', 23], ['2026 紅磚還在', 27], ['長榮檔案夾', 30], ['參考資料', 34]]
    }
};

const PAGE_RATIO = 1500 / 2122; // A4
const $ = id => document.getElementById(id);
const id = new URLSearchParams(location.search).get('book');
const book = Object.hasOwn(BOOKS, id) ? BOOKS[id] : null;

if (!book) {
    location.replace('ancient-sites.html');
} else {
    startReader();
}

function startReader() {
    const stage = $('stage');
    const zoomBox = $('zoom-box');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const src = n => `../images/ebook/${id}/${String(n).padStart(2, '0')}.webp`;

    let flip = null;      // 翻頁元件
    let holder = null;    // 書本外框
    let imgs = [];
    let twoPages = true;  // 是否攤開成兩頁
    let size = '';
    let page = Math.min(Math.max(parseInt(location.hash.slice(1), 10) || 1, 1), book.pages);

    const [backHref, backName] = book.back || ['ancient-sites.html', '古蹟認獻計劃'];
    $('back').href = backHref;
    $('back').textContent = '← ' + backName;
    document.title = `${book.title} | ${document.title}`;
    $('book-title').textContent = book.title;
    $('pdf').href = book.pdf;
    $('chapter').innerHTML = book.chapters.map(([name, n]) => `<option value="${n}">${name}</option>`).join('');

    // 目前看得到的頁：封面單獨一頁，之後每兩頁一組
    function visible() {
        if (!twoPages || page === 1) return [page];
        const left = page % 2 ? page - 1 : page;
        return left < book.pages ? [left, left + 1] : [left];
    }

    function build() {
        const w = stage.clientWidth - 24;
        const h = stage.clientHeight - 24;
        twoPages = w > h * 0.95 && w >= 560;
        const pageW = Math.floor(Math.min(twoPages ? w / 2 : w, h * PAGE_RATIO));
        const pageH = Math.round(pageW / PAGE_RATIO);
        const next = `${twoPages}-${pageW}`;
        if (pageW < 80 || next === size) return;
        size = next;

        if (flip) flip.destroy();
        stage.replaceChildren();
        holder = document.createElement('div');
        holder.className = 'book';
        holder.style.width = pageW * (twoPages ? 2 : 1) + 'px';
        holder.style.height = pageH + 'px';
        const root = document.createElement('div');
        holder.append(root);
        stage.append(holder);

        imgs = [];
        const leaves = Array.from({ length: book.pages }, (_, i) => {
            const leaf = document.createElement('div');
            leaf.className = 'leaf';
            const img = document.createElement('img');
            img.alt = `${book.title}，第 ${i + 1} 頁`;
            img.draggable = false;
            imgs.push(img);
            leaf.append(img);
            return leaf;
        });
        root.append(...leaves);

        flip = new St.PageFlip(root, {
            width: pageW,
            height: pageH,
            size: 'fixed',
            showCover: true,
            usePortrait: true,
            startPage: page - 1,
            flippingTime: 750,
            maxShadowOpacity: 0.4,
            mobileScrollSupport: false
        });
        loadNear();
        flip.loadFromHTML(leaves);
        flip.on('flip', e => { page = e.data + 1; update(); });
        update();
    }

    // 只載入目前這頁前後幾頁的圖
    function loadNear() {
        for (let n = page - 3; n <= page + 5; n++) {
            const img = imgs[n - 1];
            if (img && !img.src) img.src = src(n);
        }
    }

    function update() {
        loadNear();
        const now = visible();
        const last = now[now.length - 1];
        $('count').textContent = `${now.join('–')} / ${book.pages}`;
        $('prev').disabled = $('zoom-prev').disabled = now[0] === 1;
        $('next').disabled = $('zoom-next').disabled = last === book.pages;

        const chapter = book.chapters.filter(c => c[1] <= last).pop();
        $('chapter').value = chapter[1];

        // 封面、封底只有一頁時，把書移到正中央
        holder.dataset.side = !twoPages || now.length === 2 ? '' : now[0] === 1 ? 'front' : 'back';

        history.replaceState(null, '', '#' + now[0]);
        if (zoomBox.open) showZoom();
    }

    function goTo(n) {
        if (n < 1 || n > book.pages) return;
        page = n;
        loadNear();
        flip.turnToPage(n - 1);
        update();
    }

    function turn(step) {
        const now = visible();
        const target = step > 0 ? now[now.length - 1] + 1 : now[0] - 1;
        if (target < 1 || target > book.pages) return;
        if (calm || zoomBox.open) goTo(target);
        else if (step > 0) flip.flipNext();
        else flip.flipPrev();
    }

    function showZoom() {
        $('zoom-pages').replaceChildren(...visible().map(n => {
            const img = new Image();
            img.src = src(n);
            img.alt = `${book.title}，第 ${n} 頁`;
            return img;
        }));
        $('zoom-pages').scrollTo(0, 0);
    }

    $('prev').onclick = $('zoom-prev').onclick = () => turn(-1);
    $('next').onclick = $('zoom-next').onclick = () => turn(1);
    $('chapter').onchange = e => goTo(Number(e.target.value));
    $('zoom').onclick = () => { zoomBox.showModal(); showZoom(); $('zoom-pages').focus(); };
    $('zoom-close').onclick = () => zoomBox.close();

    if (document.fullscreenEnabled) {
        $('full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
        document.addEventListener('fullscreenchange', () => { $('full').textContent = document.fullscreenElement ? '離開全螢幕' : '全螢幕'; });
    } else {
        $('full').hidden = true; // iPhone 不支援
    }

    document.addEventListener('keydown', e => {
        if (e.target.tagName === 'SELECT' || e.altKey || e.ctrlKey || e.metaKey) return;
        // 放大後畫面較寬時，左右鍵留給捲動
        const box = $('zoom-pages');
        const arrows = !zoomBox.open || box.scrollWidth <= box.clientWidth;
        if ((arrows && e.key === 'ArrowRight') || e.key === 'PageDown') { e.preventDefault(); turn(1); }
        if ((arrows && e.key === 'ArrowLeft') || e.key === 'PageUp') { e.preventDefault(); turn(-1); }
        if (e.key === 'Home' && !zoomBox.open) goTo(1);
        if (e.key === 'End' && !zoomBox.open) goTo(book.pages);
    });

    let timer;
    new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(build, 150); }).observe(stage);
    build();
}
