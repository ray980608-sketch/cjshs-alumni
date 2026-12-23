/**
 * 長榮中學校友辦公室：一次建立三份 Google 表單
 *   1. 數位校友卡申請／補發
 *   2. 校友資料更新
 *   3. 各項證件申請
 * 三份表單的回覆會集中在同一個試算表，各佔一個分頁。
 *
 * 用法：在 https://script.new 貼上全部內容 → 存檔 → 執行 createForms → 看「執行記錄」的網址。
 * 已經建過就不會重複建立，只會再列出一次網址。
 */

const CONTACT = '電話：06-2381711 分機 1568（週一至週五 08:00－17:00）';

const DEPARTMENTS = ['普通科 高中部', '國中部', '綜合商業科', '電工科', '國際貿易科', '機械製圖科', '美工科', '電機科', '資訊科', '資料處理科', '應用外語科', '廣告設計科', '觀光事業科', '多媒體設計科', '流通事業科', '機電科', '補校', '進修部'];

// 校友辦公室受理的證件。請依實際可辦理的項目增減（畢業證明書、成績單是教務處的業務）。
const DOCUMENTS = ['實體校友證', '校友身分證明', '校友會會員證明', '傑出校友證明', '捐款或認獻證明'];

function createForms() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('sheet')) {
    props.setProperty('sheet', SpreadsheetApp.create('校友辦公室表單回覆').getId());
  }
  const sheetId = props.getProperty('sheet');

  const jobs = [
    ['card', '數位校友卡', buildCardForm],
    ['update', '校友資料更新', buildUpdateForm],
    ['documents', '各項證件申請', buildDocumentForm],
  ];

  const lines = [];
  jobs.forEach(([key, name, build]) => {
    let id = props.getProperty(key);
    if (!id) {
      const form = build();
      form.setDestination(FormApp.DestinationType.SPREADSHEET, sheetId);
      if (typeof form.setPublished === 'function') form.setPublished(true);
      id = form.getId();
      props.setProperty(key, id);
    }
    const form = FormApp.openById(id);
    form.setRequireLogin(false); // 學校帳號預設只限校內填寫，這裡開放給校友
    lines.push(name, '　填寫網址：' + form.getPublishedUrl(), '　編輯網址：' + form.getEditUrl());
  });
  lines.push('回覆試算表：' + SpreadsheetApp.openById(sheetId).getUrl());
  Logger.log('\n' + lines.join('\n'));
}

// ---------- 1. 數位校友卡 ----------
function buildCardForm() {
  const form = newForm('數位校友卡申請／補發',
    '第一次申請、卡片遺失或資料有誤，都可以填這份表單。校友辦公室核對資料後，會用您留下的方式聯絡您。',
    '申請已送出。校友辦公室核對資料後會與您聯絡。');
  addConsent(form, '核對校友身分、製作與寄送數位校友卡，以及相關聯繫');

  form.addSectionHeaderItem().setTitle('申請內容');
  choice(form, '申請類別', ['第一次申請', '補發', '卡片資料更正'], true);
  text(form, '補發原因或需要更正的內容', false, '第一次申請可以不填。');

  addIdentity(form);
  addContact(form);
  paragraph(form, '其他說明', false);
  return form;
}

// ---------- 2. 校友資料更新 ----------
function buildUpdateForm() {
  const form = newForm('校友資料更新',
    '搬家、換電話或換工作了嗎？只要填寫有變動的欄位，沒有變動的可以留白。',
    '更新資料已送出，謝謝您。如需核對，校友辦公室會與您聯絡。');
  addConsent(form, '核對校友身分、更新校友資料與後續聯繫');

  addIdentity(form);
  text(form, '原本登記的電話或電子信箱', false, '用來找到您的舊資料，不記得可以留白。');
  phone(form, '目前可以聯絡到您的電話', true, '核對資料時使用。');

  form.addSectionHeaderItem().setTitle('要更新的資料').setHelpText('只填有變動的欄位。');
  checkbox(form, '這次要更新哪些項目？', ['姓名', '手機', '電子信箱', 'LINE', '居住城市', '服務單位或職稱', '其他'], true);
  text(form, '新的姓名', false);
  phone(form, '新的手機', false);
  email(form, '新的電子信箱', false);
  text(form, '新的 LINE ID', false);
  text(form, '目前居住城市', false, '例：台南市東區、美國洛杉磯');
  text(form, '目前服務單位', false);
  text(form, '目前職稱', false);
  choice(form, '是否願意收到校友活動訊息？', ['願意', '不需要'], true);
  paragraph(form, '其他要更新或補充的內容', false);
  return form;
}

// ---------- 3. 各項證件申請 ----------
function buildDocumentForm() {
  const form = newForm('各項證件申請',
    '這份表單受理校友辦公室的證件。畢業證明書、成績單等學籍文件，請洽教務處。\n\n' +
    '填寫後，承辦人員會與您聯絡，說明辦理方式與領取時間。' +
    '送出表單不代表已完成申請。為了保護您的個資，請不要在表單裡填寫身分證字號或上傳證件照片。',
    '申請需求已送出。承辦人員會與您聯絡，說明辦理方式與領取時間。');
  addConsent(form, '核對申請人身分、辦理證件申請與相關聯繫');

  form.addSectionHeaderItem().setTitle('申請項目');
  checkbox(form, '要申請哪些證件？', DOCUMENTS, true, true);
  text(form, '各需要幾份？', true, '例：校友身分證明 1 份');
  choice(form, '用途', ['個人留存', '求職或推薦', '遺失補發'], false, true);
  form.addDateItem().setTitle('希望何時以前拿到').setHelpText('供承辦人員參考，實際時間以通知為準。').setRequired(false);

  addIdentity(form);
  addContact(form);

  form.addSectionHeaderItem().setTitle('領取');
  choice(form, '希望的領取方式', ['本人到校領取', '委託他人到校領取', '郵寄'], true)
    .setHelpText('是否可以委託或郵寄，以及需要準備的文件，由承辦人員確認。');
  paragraph(form, '其他說明', false);
  return form;
}

// ---------- 共用欄位 ----------
function newForm(title, description, confirmation) {
  return FormApp.create(title)
    .setTitle('長榮中學校友辦公室｜' + title)
    .setDescription(description + '\n\n' + CONTACT)
    .setConfirmationMessage(confirmation + '\n\n' + CONTACT)
    .setProgressBar(false)
    .setShowLinkToRespondAgain(false);
}

function addConsent(form, purpose) {
  form.addSectionHeaderItem().setTitle('個人資料蒐集告知').setHelpText(
    '蒐集者：長榮中學校友辦公室\n' +
    '目的：' + purpose + '。\n' +
    '資料類別：您在本表單填寫的內容。\n' +
    '利用期間與地區：上述目的存續期間或依法令規定的保存期間，於中華民國境內利用。\n' +
    '利用對象與方式：由校友辦公室及校內承辦單位，以電子或書面方式處理。\n' +
    '您的權利：可以要求查詢、閱覽、複製、補充、更正、停止使用或刪除個人資料，請用下方電話與我們聯絡。\n' +
    '不提供的影響：若不提供必填資料，我們可能無法核對身分或受理。\n\n' + CONTACT);
  checkbox(form, '個人資料使用同意', ['我已閱讀並同意以上內容'], true);
}

function addIdentity(form) {
  form.addSectionHeaderItem().setTitle('校友資料');
  text(form, '姓名', true);
  text(form, '在校時的姓名', false, '如果改過名字，請填寫。');
  text(form, '畢業年度（民國）', true, '例：85。不確定可以寫大約年份；沒有畢業請寫離校年份。');
  form.addListItem().setTitle('科別').setChoiceValues(DEPARTMENTS.concat(['其他或不確定'])).setRequired(true);
}

function addContact(form) {
  form.addSectionHeaderItem().setTitle('聯絡方式');
  phone(form, '手機或聯絡電話', true, '在國外請加上國碼，例：+1 213 555 0100');
  email(form, '電子信箱', true);
  text(form, 'LINE ID', false);
}

function text(form, title, required, help) {
  const item = form.addTextItem().setTitle(title).setRequired(required);
  if (help) item.setHelpText(help);
  return item;
}

function paragraph(form, title, required) {
  return form.addParagraphTextItem().setTitle(title).setRequired(required);
}

function phone(form, title, required, help) {
  return text(form, title, required, help).setValidation(
    FormApp.createTextValidation().setHelpText('請填寫電話號碼，可以使用數字、空格、+、-、# 和括號。')
      .requireTextMatchesPattern('[0-9+#() -]{8,25}').build());
}

function email(form, title, required) {
  return text(form, title, required).setValidation(
    FormApp.createTextValidation().setHelpText('請確認電子信箱格式，例：name@example.com').requireTextIsEmail().build());
}

function choice(form, title, options, required, other) {
  const item = form.addMultipleChoiceItem().setTitle(title).setChoiceValues(options).setRequired(required);
  if (other) item.showOtherOption(true);
  return item;
}

function checkbox(form, title, options, required, other) {
  const item = form.addCheckboxItem().setTitle(title).setChoiceValues(options).setRequired(required);
  if (other) item.showOtherOption(true);
  return item;
}
