// ==========================================================================
// 校友商場：收到網站的訂購登記後，寄一封信到下面的信箱
// 這個檔案要貼到 Google Apps Script 部署，不用上傳到學校網站
// 部署設定：網頁應用程式／執行身分「我」／誰可以存取「所有人」
// ==========================================================================
const ORDER_TO = '31b011@st.cjshs.tn.edu.tw';

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    const line = (v, max) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);

    // website 是訪客看不到的欄位，有填的就是垃圾訊息機器人：假裝成功，不寄信
    if (d.website) return reply({ ok: true });

    const id = line(d.id, 60);
    const name = line(d.name, 50);
    const tel = line(d.tel, 30);
    const items = (Array.isArray(d.items) ? d.items : []).slice(0, 50)
      .map(i => ({ name: line(i.name, 40), qty: Math.floor(Number(i.qty)) }))
      .filter(i => i.name && i.qty >= 1 && i.qty <= 99);
    if (!id || !name || !tel || !items.length) return reply({ ok: false, error: 'invalid' });

    // 同一筆登記重送時不要寄兩封
    lock.waitLock(10000);
    const cache = CacheService.getScriptCache();
    if (cache.get(id)) return reply({ ok: true });

    MailApp.sendEmail({
      to: ORDER_TO,
      name: '校友商場',
      subject: '校友商場訂購登記：' + name,
      body: [
        '【校友商場訂購登記】',
        ...items.map(i => '・' + i.name + ' × ' + i.qty),
        '共 ' + items.reduce((n, i) => n + i.qty, 0) + ' 件',
        '金額：' + line(d.total, 60),
        '',
        '姓名：' + name,
        '聯絡電話：' + tel,
        '取貨方式：' + line(d.pickup, 20),
        '付款方式：' + (line(d.pay, 20) || '未填'),
        '備註：' + (line(d.note, 500) || '無'),
        '',
        '登記時間：' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy/MM/dd HH:mm')
      ].join('\n')
    });
    cache.put(id, '1', 21600);
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'failed' });
  } finally {
    lock.releaseLock();
  }
}

function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
