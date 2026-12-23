// ==========================================================================
// 校友商場：商品資料（要改價格、名稱、說明，只要改這個檔案）
// ==========================================================================

// 收件窗口：訂購登記會寄到這個信箱
const SHOP_CONTACT = '31b011@st.cjshs.tn.edu.tw';

// 寄信程式的網址（Google Apps Script，程式在 google-forms/shop-order.gs）。
// 有填：訪客按下送出就直接寄信。留空：改為開啟訪客自己的郵件程式
// 直接寄信時，收件人以 shop-order.gs 裡的 ORDER_TO 為準，換信箱時兩邊都要改
const SHOP_ORDER_URL = 'https://script.google.com/macros/s/AKfycbzgid5QFXz8wxGtvk657SM_KVmPgguAoJZllK8pfDKuWP4uU3IG1fCRYxTbbqRAS82X/exec';

const SHOP_CATEGORIES = [
    { id: 'stationery', name: '文具' },
    { id: 'daily',      name: '生活用品' },
    { id: 'souvenir',   name: '紀念小物' }
];

// 每件商品：
//   id     代號，也是商品圖的檔名（images/shop/代號.webp）。上架後不要再改，不然訪客購物車裡的這項會消失
//   price  價格（數字，不加引號），例如 price: 280。還沒定價請寫 null，畫面會顯示「價格待公布」
//   photos 點開商品後看到的完整照片（images/shop/full-編號.webp）
// 暫時不賣：在那一行最前面加上 //
const PRODUCTS = [
    { id: 'notebook',  category: 'stationery', name: '鐘樓筆記本',   price: null, desc: '墨綠封面，配上金色鐘樓與葉紋，側邊有束帶。',         photos: ['02-04', '02-03'] },
    { id: 'pen',       category: 'stationery', name: '鐘樓原子筆',   price: null, desc: '墨綠筆身，金色筆夾，筆桿上有鐘樓與葉紋。',         photos: ['02-05', '02-04'] },
    { id: 'fountain',  category: 'stationery', name: '鋼筆（附筆盒）', price: null, desc: '墨綠鋼筆，附同色系筆盒，適合送禮。',               photos: ['04-07'] },
    { id: 'letter',    category: 'stationery', name: '信紙信封組',   price: null, desc: '米白信紙印有淡色鐘樓，搭配同系列信封。',           photos: ['01-03', '01-04'] },
    { id: 'folder',    category: 'stationery', name: '文件夾',       price: null, desc: '墨綠封面，內側有口袋，可以收納文件。',             photos: ['01-06', '01-05'] },
    { id: 'calendar',  category: 'stationery', name: '桌曆',         price: null, desc: '線圈裝訂，每月一頁，右側印有鐘樓。',               photos: ['01-07'] },
    { id: 'bookmark',  category: 'stationery', name: '流蘇書籤',     price: null, desc: '墨綠書籤，寫著「傳承、連結、延續」，附流蘇。',     photos: ['03-01'] },
    { id: 'washi',     category: 'stationery', name: '紙膠帶',       price: null, desc: '鐘樓與綠葉圖案，貼手帳或包裝都合適。',             photos: ['04-06', '04-05'] },
    { id: 'canvas',    category: 'daily',      name: '帆布袋',       price: null, desc: '米白袋身，墨綠提帶，正面是鐘樓與葉紋。',           photos: ['03-01'] },
    { id: 'eco',       category: 'daily',      name: '環保袋',       price: null, desc: '米白袋身與提帶，輕便好收。',                       photos: ['03-02'] },
    { id: 'tumbler',   category: 'daily',      name: '隨行杯',       price: null, desc: '墨綠杯身，印有金色鐘樓與葉紋。',                   photos: ['03-03', '03-02'] },
    { id: 'mug',       category: 'daily',      name: '馬克杯',       price: null, desc: '白色杯身，印有金色鐘樓與綠葉。',                   photos: ['03-03'] },
    { id: 'giftbag',   category: 'daily',      name: '禮品袋',       price: null, desc: '墨綠提袋，送禮時裝起來更正式。',                   photos: ['03-04'] },
    { id: 'key-tower', category: 'souvenir',   name: '鐘樓鑰匙圈',   price: null, desc: '把長榮鐘樓縮小，掛在鑰匙或書包上。',               photos: ['04-03', '04-01'] },
    { id: 'key-round', category: 'souvenir',   name: '圓形鑰匙圈',   price: null, desc: '墨綠圓牌，正面是鐘樓與 CHANG JUNG 字樣。',         photos: ['04-01'] },
    { id: 'badge',     category: 'souvenir',   name: '鐘樓徽章',     price: null, desc: '圓形徽章，鐘樓下方環繞金色葉紋。',                 photos: ['04-02'] },
    { id: 'sticker',   category: 'souvenir',   name: '造型貼紙',     price: null, desc: '鐘樓、綠葉與校友辦公室字樣，共五款圖案。',         photos: ['04-04'] }
];
