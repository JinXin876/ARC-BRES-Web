let newsRecords = [];
let eventRecords = [];
let siteContent = {};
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
  if (page && !['news','center-seminar','bioresource-seminar','sakura-science','instruments','books'].includes(page)) return;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch('data/site-content.json', {
      cache: 'no-store', signal: controller.signal
    });
    if (!response.ok) throw new Error('News JSON: HTTP ' + response.status);
    const data = await response.json();
    if (!validSiteContent(data)) throw new Error('Invalid site content dataset');
    siteContent = data;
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
