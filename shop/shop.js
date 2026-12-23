// ==========================================================================
// 校友商場：商品列表、商品詳情、購物車（商品資料在 shop-data.js）
// ==========================================================================
(() => {
    const CART_KEY = 'cjshs-cart';
    const MAX_QTY = 99;
    const $ = id => document.getElementById(id);
    const find = id => PRODUCTS.find(p => p.id === id);
    const money = n => 'NT$ ' + n.toLocaleString('zh-TW');
    const priceText = p => p.price == null ? '價格待公布' : money(p.price);

    // 建立元素，文字一律用 textContent
    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    function button(className, text, onClick, label) {
        const node = el('button', className, text);
        node.type = 'button';
        node.addEventListener('click', onClick);
        if (label) node.setAttribute('aria-label', label);
        return node;
    }

    // ---------- 購物車資料：{ 商品代號: 數量 }，存在訪客自己的瀏覽器 ----------
    let cart = loadCart();

    function loadCart() {
        const clean = {};
        try {
            const saved = JSON.parse(localStorage.getItem(CART_KEY)) || {};
            // 已下架的商品、不合理的數量就略過
            PRODUCTS.forEach(({ id }) => {
                const n = Math.floor(Number(saved[id]));
                if (n > 0) clean[id] = Math.min(n, MAX_QTY);
            });
        } catch (e) { /* 讀不到就當成空的 */ }
        return clean;
    }

    function setQty(id, n) {
        if (n > 0) cart[id] = Math.min(n, MAX_QTY);
        else delete cart[id];
        try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* 無痕模式等情況存不了就算了 */ }
        render();
    }

    let toastTimer;
    function add(id) {
        const full = cart[id] >= MAX_QTY;
        setQty(id, (cart[id] || 0) + 1);
        $('toast').textContent = full ? `每項最多 ${MAX_QTY} 件` : `已放入購物車：${find(id).name}`;
        $('toast').classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2200);
    }

    // ---------- 商品列表 ----------
    let category = '';
    const addButtons = {};
    const cards = {};

    [{ id: '', name: '全部' }, ...SHOP_CATEGORIES].forEach(c => {
        const tab = button('', c.name, () => { category = c.id; showCategory(); });
        tab.dataset.id = c.id;
        $('tabs').append(tab);
    });

    PRODUCTS.forEach(p => {
        const img = el('img');
        img.src = `../images/shop/${p.id}.webp`;
        img.alt = '';
        img.loading = 'lazy';
        img.width = img.height = 800;
        const open = button('shop-open', null, () => openDetail(p));
        open.append(img, el('h2', '', p.name));
        addButtons[p.id] = button('shop-add', '放入購物車', () => add(p.id));
        cards[p.id] = el('li');
        cards[p.id].append(open, el('p', 'shop-price', priceText(p)), addButtons[p.id]);
        $('grid').append(cards[p.id]);
    });

    function showCategory() {
        PRODUCTS.forEach(p => { cards[p.id].hidden = Boolean(category) && p.category !== category; });
        $('tabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === category));
    }

    // ---------- 商品詳情 ----------
    let current = null;

    function openDetail(p) {
        current = p;
        const thumbs = p.photos.map((n, i) => {
            const thumb = button('', null, () => showPhoto(n), `第 ${i + 1} 張照片`);
            const img = el('img');
            img.src = `../images/shop/full-${n}.webp`;
            img.alt = '';
            thumb.dataset.photo = n;
            thumb.append(img);
            return thumb;
        });
        $('detail-thumbs').replaceChildren(...thumbs);
        $('detail-thumbs').hidden = thumbs.length < 2;
        showPhoto(p.photos[0]);
        $('detail-name').textContent = p.name;
        $('detail-price').textContent = priceText(p);
        $('detail-desc').textContent = p.desc;
        $('detail').showModal();
    }

    function showPhoto(n) {
        $('detail-photo').src = `../images/shop/full-${n}.webp`;
        $('detail-photo').alt = current.name + '模擬圖';
        $('detail-thumbs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.photo === n));
    }

    $('detail-add').addEventListener('click', () => { add(current.id); $('detail').close(); });

    // ---------- 購物車畫面 ----------
    const lines = () => PRODUCTS.filter(p => cart[p.id]).map(p => ({ ...p, qty: cart[p.id] }));

    function sumText(items) {
        const priced = items.filter(p => p.price != null);
        const pending = items.filter(p => p.price == null).reduce((n, p) => n + p.qty, 0);
        if (!priced.length) return '價格待公布';
        const total = money(priced.reduce((n, p) => n + p.price * p.qty, 0));
        return pending ? `${total}（另有 ${pending} 件價格待公布）` : total;
    }

    function cartRow(p) {
        const li = el('li');
        const img = el('img');
        img.src = `../images/shop/${p.id}.webp`;
        img.alt = '';
        const info = el('div');
        info.append(el('h3', '', p.name), el('p', 'shop-small', p.price == null ? priceText(p) : `${money(p.price)} × ${p.qty} = ${money(p.price * p.qty)}`));

        // 重畫清單後，把焦點放回同一顆按鈕，鍵盤操作才不會跳掉
        const change = (action, n) => () => {
            setQty(p.id, n);
            const again = $('cart-list').querySelector(`[data-key="${p.id}-${action}"]`);
            (again && !again.disabled ? again : $('cart-title')).focus();
        };
        const step = el('div', 'shop-step');
        const minus = button('', '−', change('minus', p.qty - 1), `${p.name}減少一件`);
        const plus = button('', '＋', change('plus', p.qty + 1), `${p.name}增加一件`);
        minus.disabled = p.qty === 1;
        plus.disabled = p.qty === MAX_QTY;
        minus.dataset.key = p.id + '-minus';
        plus.dataset.key = p.id + '-plus';
        step.append(minus, el('span', '', p.qty), plus);
        info.append(step);
        li.append(img, info, button('shop-link', '移除', change('remove', 0), `移除${p.name}`));
        return li;
    }

    function render() {
        const items = lines();
        const count = items.reduce((n, p) => n + p.qty, 0);
        $('cart-count').textContent = count;
        $('cart-open').setAttribute('aria-label', `購物車，共 ${count} 件`);
        PRODUCTS.forEach(p => {
            const n = cart[p.id];
            addButtons[p.id].textContent = n ? `已放入 ${n} 件，再加一件` : '放入購物車';
            addButtons[p.id].classList.toggle('added', Boolean(n));
        });
        $('cart-empty').hidden = count > 0;
        $('cart-main').hidden = $('cart-foot').hidden = count === 0;
        $('cart-list').replaceChildren(...items.map(cartRow));
        $('cart-qty').textContent = `共 ${count} 件`;
        $('cart-sum').textContent = sumText(items);
    }

    $('cart-open').addEventListener('click', () => {
        $('cart-empty-text').textContent = '購物車還是空的。';
        $('cart').showModal();
    });
    $('cart-clear').addEventListener('click', () => {
        if (!confirm('要清空購物車嗎？')) return;
        Object.keys(cart).forEach(id => delete cart[id]);
        setQty('', 0);
        $('cart-title').focus();
    });

    // 點視窗外面或關閉按鈕都可以關
    document.querySelectorAll('dialog').forEach(box => {
        box.addEventListener('click', e => {
            if (e.target === box || e.target.closest('[data-close]')) box.close();
        });
    });

    // ---------- 訂購登記 ----------
    function orderText() {
        const d = new FormData($('order'));
        const items = lines();
        return [
            '【校友商場訂購登記】',
            ...items.map(p => `・${p.name} × ${p.qty}${p.price == null ? '' : `（${money(p.price * p.qty)}）`}`),
            `合計：${items.reduce((n, p) => n + p.qty, 0)} 件，${sumText(items)}`,
            '',
            `姓名：${d.get('name')}`,
            `聯絡電話：${d.get('tel')}`,
            `取貨方式：${d.get('pickup')}`,
            `付款方式：${d.get('pay')}`,
            `備註：${d.get('note') || '無'}`
        ].join('\n');
    }

    if (SHOP_ORDER_URL) {
        $('order-send').textContent = '送出登記';
        $('order-status').textContent = '送出後會直接寄給商場窗口，資料只用來聯絡這次登記。';
    }

    function openMail() {
        const body = encodeURIComponent(orderText().replace(/\n/g, '\r\n'));
        location.href = `mailto:${SHOP_CONTACT}?subject=${encodeURIComponent('校友商場訂購登記')}&body=${body}`;
        $('order-status').textContent = `已開啟郵件程式，請在裡面按下傳送。沒有反應的話，請改用「複製登記內容」，寄到 ${SHOP_CONTACT}。`;
    }

    let orderId = ''; // 同一筆登記重送時沿用，寄信程式才不會寄兩封
    let sending = false;

    async function sendOrder() {
        if (sending) return;
        sending = true;
        const items = lines();
        const snapshot = JSON.stringify(cart);
        const d = Object.fromEntries(new FormData($('order')));
        const content = JSON.stringify({ ...d, items: items.map(p => ({ name: p.name, qty: p.qty })), total: sumText(items) });
        if (sendOrder.last !== content) {
            sendOrder.last = content;
            orderId = Date.now().toString(36) + Math.random().toString(36).slice(2);
        }
        $('order-send').disabled = true;
        $('order-send').textContent = '送出中…';
        $('order-status').textContent = '正在送出，請稍候。';
        try {
            // 用純文字格式送，Google 才會接受跨網站的請求
            const res = await fetch(SHOP_ORDER_URL, {
                method: 'POST',
                body: JSON.stringify({ ...JSON.parse(content), id: orderId }),
                signal: AbortSignal.timeout(30000)
            });
            if (!(await res.json()).ok) throw new Error('寄信程式回報失敗');
            sendOrder.last = '';
            $('order').reset();
            $('order-status').textContent = '送出後會直接寄給商場窗口，資料只用來聯絡這次登記。';
            // 送出途中又改了購物車（例如在另一個分頁），就保留新的內容
            if (JSON.stringify(cart) === snapshot) {
                Object.keys(cart).forEach(id => delete cart[id]);
                setQty('', 0);
                $('cart-empty-text').textContent = '登記已送出，謝謝您！我們會與您聯絡，確認價格與取貨方式。';
                $('cart-title').focus();
            } else {
                $('order-status').textContent = '登記已送出。購物車在送出途中有變動，請確認目前的內容。';
            }
        } catch (e) {
            console.warn(e);
            $('order-status').textContent = `沒有送出成功，請再按一次。還是不行的話，請按「複製登記內容」，寄到 ${SHOP_CONTACT}。`;
        } finally {
            sending = false;
            $('order-send').disabled = false;
            $('order-send').textContent = '送出登記';
        }
    }

    $('order').addEventListener('submit', e => {
        e.preventDefault();
        if (SHOP_ORDER_URL) sendOrder();
        else openMail();
    });

    $('order-copy').addEventListener('click', async () => {
        if (!$('order').reportValidity()) return;
        try {
            await navigator.clipboard.writeText(orderText());
            $('order-status').textContent = `已複製，請貼到 Email 寄至 ${SHOP_CONTACT}。`;
        } catch (e) {
            $('order-status').textContent = '這個瀏覽器不允許自動複製，請直接按上面的按鈕送出。';
        }
    });

    // 同時開兩個分頁時，購物車保持一致
    window.addEventListener('storage', e => {
        if (e.key === CART_KEY || e.key === null) { cart = loadCart(); render(); }
    });

    showCategory();
    render();
})();
