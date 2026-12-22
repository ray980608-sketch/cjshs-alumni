// 全站新聞資料庫
const newsData = [
    {
        id: 3,
        title: "長榮中學創校141週年校慶 跨越六十載的情誼揭牌與《尋找湯德章》教育公播版贈影傳承",
        date: "2026.09.21",
        category: "活動紀錄",
        imgUrl: "images/711489640.jpg",
        posterUrl: null,                         // 無海報
        detailUrl: "./news-record/news1.html",

        fullContent: "私立長榮中學於2026年9月21日盛大舉行創校141週年校慶感恩禮拜。今年校慶以「承前啟後、轉型躍升」為核心，董事長陳信良與校長許德勝親臨主持，除了展望學校邁向「國際教育特色學校」的宏偉藍圖外，現場更舉行了感人至深的「磚情六十載・母校感恩懷」看台紀念牌揭牌儀式，以及紀錄片《尋找湯德章》教育公播版的捐贈儀式，象徵著跨世代校友對母校的深厚情感與對臺灣本土人權教育的無私奉獻。"
    },
    {
        id: 2,
        title: "CEO聯誼活動 圓滿成功！",
        date: "2026.07.31",
        category: "活動紀錄",
        imgUrl: "images/IMG_3446.JPG",
        posterUrl: "images/0717-poster.jpg",      // 活動海報
        detailUrl: "./news-record/news2.html",

        fullContent: "校友會辦公室成立後，第一次的聯誼會，本次聯誼會以CEO為交流主軸，促進校友之間的互動與合作。活動中，各位CEO分享了各自的經營經驗與心得，也探討了未來合作的可能性，現場氣氛熱烈，交流深入。活動圓滿成功！也成功促進辦公室發展可能！"
    },
    {
        id: 1,
        title: "「我是長榮人—星火計畫」正式啟航",
        date: "2026.06.01",
        category: "計畫公告",
        imgUrl: "images/cjshs-alumni.jpg",      // 卡片封面圖 (內文第一張大图共用)
        posterUrl: null,    // 活動海報 (若無可寫 null)
        detailUrl: "./news-record/news3.html",                 // 獨立頁面連結 (或 news-detail.html?id=1)
                                 
        fullContent: "跨越百年，母校培育超過八萬名校友。我們正式發起星火計畫，串聯全球校友力量，打造專屬長榮人的互助生態圈。不論你在哪裡、從事什麼行業，歡迎點擊表單登錄校友資料，一起點亮長榮人的點點星火。"
    },
];