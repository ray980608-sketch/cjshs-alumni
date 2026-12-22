// ==========================================================================
// 長榮人產業資料（產業諮詢、產業地圖共用）
// ==========================================================================

// 收件窗口：諮詢單、店家登錄都會寄到這個信箱
const INDUSTRY_CONTACT = 'cj1966@cjshs.tn.edu.tw';

// 產業分類。ask 是諮詢頁顯示的提問方向
const INDUSTRIES = [
    { id: 'medical',   icon: '🩺', name: '醫療健康', ask: '科別選擇、診所經營、長照資源、醫護升學與就業' },
    { id: 'legal',     icon: '⚖️', name: '法律會計', ask: '契約審閱、公司設立、稅務申報、智慧財產權' },
    { id: 'tech',      icon: '💻', name: '科技工程', ask: '數位轉型、系統開發、設備自動化、工程師職涯' },
    { id: 'finance',   icon: '🏦', name: '金融保險', ask: '創業貸款、企業保險、金融業求職' },
    { id: 'food',      icon: '🍜', name: '餐飲食品', ask: '開店評估、食品法規、品牌與通路' },
    { id: 'education', icon: '📚', name: '教育文化', ask: '升學方向、教職、補教經營、出版與展演' },
    { id: 'design',    icon: '🎨', name: '設計媒體', ask: '品牌識別、攝影錄像、網站製作、作品集建議' },
    { id: 'building',  icon: '🏗️', name: '營建不動產', ask: '室內裝修、土地與建物、工程發包' },
    { id: 'trade',     icon: '🏭', name: '製造貿易', ask: '尋找代工、進出口流程、海外市場' },
    { id: 'other',     icon: '🌱', name: '其他領域', ask: '找不到合適的分類，直接說明就可以' }
];

// 店家／企業名單
// 新增一筆：複製一個 { } 區塊，改成真實資料，並拿掉 sample: true
//   region   縣市名稱，不加「市」或「縣」，例如 '臺南'、'臺北'（用「臺」不用「台」）
//            新竹和嘉義要寫 '新竹市'、'新竹縣'、'嘉義市'、'嘉義縣'；國外請寫 '海外'
//   industry 填上面產業分類的 id
//   url      官網或粉專網址，沒有就留空字串 ''
// 刊登前請先取得校友本人同意。
const ALUMNI_BUSINESSES = [
    { sample: true, name: '○○牙醫診所',     owner: '王○○', grade: '高中部第 ○○ 屆', region: '臺南', industry: 'medical',  desc: '一般牙科、兒童牙科。', offer: '校友看診免掛號費', url: '' },
    { sample: true, name: '○○小吃店',       owner: '陳○○', grade: '高中部第 ○○ 屆', region: '臺南', industry: 'food',     desc: '府城家常菜，可接校友聚餐。', offer: '出示校友卡 9 折', url: '' },
    { sample: true, name: '○○視覺設計',     owner: '林○○', grade: '多媒體設計科',     region: '臺南', industry: 'design',   desc: '品牌識別、活動攝影、網站製作。', offer: '', url: '' },
    { sample: true, name: '○○法律事務所',   owner: '李○○', grade: '高中部第 ○○ 屆', region: '高雄', industry: 'legal',    desc: '契約、勞資與公司法務。', offer: '首次諮詢 30 分鐘免費', url: '' },
    { sample: true, name: '○○精密工業',     owner: '黃○○', grade: '高中部第 ○○ 屆', region: '臺中', industry: 'trade',    desc: '金屬零件加工，接受少量打樣。', offer: '', url: '' },
    { sample: true, name: '○○資訊公司',     owner: '張○○', grade: '高中部第 ○○ 屆', region: '臺北', industry: 'tech',     desc: '企業系統開發與雲端導入。', offer: '提供在校生暑期實習', url: '' },
    { sample: true, name: '○○室內裝修',     owner: '吳○○', grade: '高中部第 ○○ 屆', region: '新北', industry: 'building', desc: '住宅與店面設計施工。', offer: '', url: '' },
    { sample: true, name: '○○ Trading Co.', owner: '蔡○○', grade: '高中部第 ○○ 屆', region: '海外', industry: 'trade',    desc: '美國加州，臺灣食品進口。', offer: '', url: '' }
];

// 小工具：建立元素，文字一律用 textContent
function makeEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
}

function mailtoLink(subject, body) {
    return `mailto:${INDUSTRY_CONTACT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
}
