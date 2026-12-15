// Set a public HTTPS JSON URL to use a remote feed. An empty value uses the site's own data folder.
const SITE_CONTENT_URL = 'https://raw.githubusercontent.com/JinXin876/ARC-BRES-Web/main/data/site-content.json';

let newsRecords = [];
let eventRecords = [];
let siteContent = {};
let staffRecords = null;
let seminarDetails = null;
let partnerData = [];
let sharedInstruments = [];
let newsFeedState = 'unavailable';

function validNewsUrl(value) {
  if (value === '') return true;
  if (typeof value !== 'string' || /[\\\s]/.test(value)) return false;
  try {
    if (/^https?:\/\//i.test(value)) {
      const url = new URL(value);
      return ['https:', 'http:'].includes(url.protocol);
    }
    if (/^[A-Za-z][A-Za-z0-9+.-]*:/.test(value) || value.startsWith('/')) return false;
    const path = decodeURIComponent(value.split(/[?#]/)[0]);
    return path.split('/').every(part => part && part !== '.' && part !== '..' && !/[:\\\x00-\x1f]/.test(part));
  } catch { return false; }
}

function validNewsRecords(records) {
  if (!Array.isArray(records)) return false;
  const ids = new Set();
  return records.every(record => {
    if (!record || typeof record.id !== 'string' || ids.has(record.id)) return false;
    ids.add(record.id);
    try {
      return validNewsUrl(record.url)
        && ['startDate', 'endDate'].every(key =>
          typeof record[key] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(record[key])
          && !Number.isNaN(Date.parse(record[key] + 'T12:00:00+09:00')))
        && record.endDate >= record.startDate
        && ['titleEn', 'titleJa', 'summaryEn', 'summaryJa'].every(key => typeof record[key] === 'string');
    } catch { return false; }
  });
}

function validSiteContent(data) {
  if (data?.schemaVersion !== 3) return false;
  if (!['news','events','sakura','bioresource','center'].every(key => validNewsRecords(data[key]))) return false;
  const textFields = (item, fields) => item && fields.every(key => typeof item[key] === 'string');
  return Array.isArray(data.partners) && data.partners.every(p =>
    textFields(p,['id','country','countryJa','name','nameJa','category','categoryJa','color'])
    && /^[\w-]+$/.test(p.id) && /^#[0-9a-f]{6}$/i.test(p.color)
    && ((p.x === undefined && p.y === undefined) ||
        (Number.isFinite(p.x) && p.x >= 0 && p.x <= 503 && Number.isFinite(p.y) && p.y >= 0 && p.y <= 578)))
    && Array.isArray(data.instruments) && data.instruments.every(i =>
      textFields(i,['nameEn','nameJa','model','campus','room','contact']) && /^(yayoi|tanashi)$/i.test(i.campus))
    && Array.isArray(data.publications) && data.publications.every(p =>
      textFields(p,['titleEn','titleJa','subtitleEn','subtitleJa','summaryEn','summaryJa','editorEn','editorJa',
        'publisherEn','publisherJa','year','languageEn','languageJa','isbn','image','url','contentsUrl',
        'contributorsUrl','partsEn','partsJa'])
      && ['image','url','contentsUrl','contributorsUrl'].every(key => validNewsUrl(p[key])));
}

async function loadNewsData() {
  const page = document.body.dataset.page;
  if (page && !['news','center-seminar','bioresource-seminar','seminar-detail','sakura-science','instruments','books','people','staff-profile','location'].includes(page)) return;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(SITE_CONTENT_URL || 'data/site-content.json', {
      cache: 'no-store', signal: controller.signal
    });
    if (!response.ok) throw new Error('News JSON: HTTP ' + response.status);
    const data = await response.json();
    if (!validSiteContent(data)) throw new Error('Invalid site content dataset');
    siteContent = data;
    if (validStaffRecords(data.staff)) staffRecords = data.staff;
    if (validSeminarDetails(data.seminarDetails)) seminarDetails = data.seminarDetails;
    newsRecords = data.news;
    eventRecords = [...data.events, ...data.bioresource, ...data.center, ...data.sakura.filter(r => !r.yearOnly)];
    partnerData = data.partners;
    sharedInstruments = data.instruments.map(i => [i.nameEn || i.nameJa, i.nameJa || i.nameEn, i.model,
      i.campus.toLowerCase() === 'yayoi' ? 'y' : 't', i.room, i.contact]);
    newsFeedState = 'ready';
  } catch (error) {
    console.warn('Unable to load the ARC-BRES news feed.', error);
  } finally { clearTimeout(timeout); }
}

function validStaffRecords(records) {
  if (!Array.isArray(records)) return false;
  const ids = new Set();
  const fields = ['id','division','nameEn','nameJa','roleEn','roleJa','affiliationEn','affiliationJa',
    'campus','photo','labUrl','email','phone','fax'];
  return records.every(person => {
    if (!person || !fields.every(field => typeof person[field] === 'string') ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(person.id) || ids.has(person.id)) return false;
    ids.add(person.id);
    return validNewsUrl(person.photo) && validNewsUrl(person.labUrl) &&
      Array.isArray(person.sections) && person.sections.every(section =>
        section && ['en', 'ja'].includes(section.language) && ['text', 'list', 'lab'].includes(section.type) &&
        typeof section.heading === 'string' && Array.isArray(section.lines) &&
        section.lines.every(line => typeof line === 'string'));
  });
}

function validSeminarDetails(records) {
  if (!Array.isArray(records)) return false;
  const ids = new Set();
  const fields = ['id', 'series', 'date', 'time', 'titleEn', 'titleJa', 'venueEn', 'venueJa',
    'descriptionEn', 'descriptionJa', 'flyerUrl', 'legacyUrl'];
  const talkFields = ['speakerEn', 'speakerJa', 'affiliationEn', 'affiliationJa', 'topicEn', 'topicJa'];
  return records.every(record => {
    if (!record || !fields.every(field => typeof record[field] === 'string') ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(record.id) || ids.has(record.id) ||
        !['bioresource', 'center'].includes(record.series) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(record.date) || !Number.isFinite(Date.parse(record.date)) ||
        !validNewsUrl(record.flyerUrl) || !validNewsUrl(record.legacyUrl) ||
        !Array.isArray(record.talks)) return false;
    ids.add(record.id);
    return record.talks.every(talk => talk && talkFields.every(field => typeof talk[field] === 'string'));
  });
}

function staffFeedNotice(lang) {
  if (newsFeedState !== 'ready') return newsFeedNotice(lang);
  const message = lang === 'ja' ? 'スタッフ情報を読み込めません。' : 'Staff information is unavailable.';
  return `<p class="news-feed-notice" role="status">${message}</p>`;
}

function newsFeedNotice(lang) {
  if (newsFeedState === 'ready') return '';
  const localFile = location.protocol === 'file:';
  const message = localFile
    ? (lang === 'ja' ? 'ローカルプレビュー用の HTTP サーバーを起動してから、このページを開いてください。'
      : 'Open this page through the local HTTP preview server to load the site data.')
    : (lang === 'ja' ? '掲載データを読み込めません。ページを再読み込みしてください。'
      : 'Site content could not be loaded. Please refresh the page.');
  return `<p class="news-feed-notice" role="status">${message}</p>`;
}
