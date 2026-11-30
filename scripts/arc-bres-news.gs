const NEWS_COLUMNS = ['startDate', 'endDate', 'titleEn', 'titleJa', 'summaryEn', 'summaryJa', 'url'];
const NEWS_TIME_ZONE = 'Asia/Tokyo';
const NEWS_SPREADSHEET_ID_PROPERTY = 'NEWS_SPREADSHEET_ID';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('ARC-BRES')
    .addItem('Export news.json', 'showNewsExport')
    .addToUi();
}

function showNewsExport() {
  const dialog = HtmlService.createHtmlOutput(`<!doctype html>
<meta charset="utf-8">
<style>
  body {font: 14px/1.5 Arial, sans-serif; margin: 16px; color: #22534b}
  pre {white-space: pre-wrap; color: #921e1e; margin: 8px 0 0}
  a {font-weight: bold; color: #22534b}
</style>
<p id="status" role="status">Reading the News sheet…</p>
<a id="download" target="_blank" rel="noopener" download="news.json" hidden>Download news.json</a>
<pre id="errors" role="alert" hidden></pre>
<script>
  const statusMessage = document.getElementById('status');
  google.script.run
    .withSuccessHandler(result => {
      const link = document.getElementById('download');
      link.href = URL.createObjectURL(new Blob([result.json], {type: 'application/json;charset=utf-8'}));
      link.hidden = false;
      statusMessage.textContent = result.count + ' news items. The file is ready to download.';
    })
    .withFailureHandler(error => {
      statusMessage.textContent = 'The export failed. Correct the sheet and try again.';
      const errors = document.getElementById('errors');
      errors.textContent = error.message;
      errors.hidden = false;
    })
    .exportNewsJson();
</script>`).setWidth(480).setHeight(245);
  SpreadsheetApp.getUi().showModalDialog(dialog, 'Export ARC-BRES news');
}

function exportNewsJson() {
  return buildNewsExport_(SpreadsheetApp.getActiveSpreadsheet());
}

// Run once from the editor of the Apps Script project bound to the News spreadsheet.
function setupNewsFeed() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet || !spreadsheet.getSheetByName('News')) {
    throw new Error('Open Apps Script from the spreadsheet containing the News sheet and run setupNewsFeed again.');
  }
  PropertiesService.getScriptProperties().setProperty(NEWS_SPREADSHEET_ID_PROPERTY, spreadsheet.getId());
}

function doGet() {
  let json;
  try {
    // A web app has no active spreadsheet, so open the configured source explicitly.
    const id = PropertiesService.getScriptProperties().getProperty(NEWS_SPREADSHEET_ID_PROPERTY);
    if (!id) throw new Error('Run setupNewsFeed from the bound Apps Script editor before using the feed.');
    json = buildNewsExport_(SpreadsheetApp.openById(id)).json;
  } catch (error) {
    console.error(error);
    json = JSON.stringify({error: 'News feed unavailable.'});
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function buildNewsExport_(spreadsheet) {
  const sheet = spreadsheet.getSheetByName('News');
  if (!sheet) throw new Error('The News sheet is missing.');
  const range = sheet.getDataRange();
  const dataset = buildNewsDataset_(range.getValues(), spreadsheet.getSpreadsheetTimeZone(), range.getDisplayValues());
  return {count: dataset.news.length, json: JSON.stringify(dataset, null, 2) + '\n'};
}

function buildNewsDataset_(values, timeZone, displayValues = []) {
  const header = (values[0] || []).map(cellText_);
  const missing = NEWS_COLUMNS.filter(name => !header.includes(name));
  const duplicates = NEWS_COLUMNS.filter(name => header.indexOf(name) !== header.lastIndexOf(name));
  if (missing.length) throw new Error('Missing News columns: ' + missing.join(', '));
  if (duplicates.length) throw new Error('Duplicate News columns: ' + duplicates.join(', '));

  const columns = NEWS_COLUMNS.map(name => [name, header.indexOf(name)]);
  const startColumn = header.indexOf('startDate');
  const endColumn = header.indexOf('endDate');
  const news = [];
  const seen = new Map();
  const errors = [];
  for (let i = 1; i < values.length; i++) {
    const rowNumber = i + 1;
    const cells = Object.fromEntries(columns.map(([name, index]) => [name, values[i][index]]));
    if (Object.values(cells).every(value => !cellText_(value))) continue;
    try {
      const displayedRow = displayValues[i] || [];
      const startDate = newsDate_(cells.startDate, 'startDate', timeZone, displayedRow[startColumn]);
      const endDate = cellText_(cells.endDate)
        ? newsDate_(cells.endDate, 'endDate', timeZone, displayedRow[endColumn])
        : startDate;
      if (endDate < startDate) throw new Error('endDate must be on or after startDate.');

      const titleEn = cellText_(cells.titleEn);
      const titleJa = cellText_(cells.titleJa);
      if (!titleEn && !titleJa) throw new Error('Enter titleEn or titleJa.');
      const summaryEn = cellText_(cells.summaryEn);
      const summaryJa = cellText_(cells.summaryJa);
      const url = newsUrl_(cells.url);
      const key = (url || 'no-url\n' + titleEn + '\n' + titleJa) + '\n' + startDate;
      if (seen.has(key)) throw new Error('Duplicate of row ' + seen.get(key) + '.');
      seen.set(key, rowNumber);

      news.push({
        id: newsId_(key), startDate, endDate,
        titleEn: titleEn || titleJa, titleJa: titleJa || titleEn,
        seminarSeries: classifyNewsSeminar_(titleEn, titleJa),
        sakuraReport: isSakuraReport_(titleEn, titleJa),
        summaryEn: summaryEn || summaryJa, summaryJa: summaryJa || summaryEn,
        url, format: /\.pdf$/i.test(url.split(/[?#]/, 1)[0]) ? 'pdf' : 'web',
      });
    } catch (error) {
      errors.push('News row ' + rowNumber + ': ' + error.message);
    }
  }
  if (errors.length) throw new Error(errors.join('\n'));
  news.sort((a, b) => b.startDate.localeCompare(a.startDate));
  return {schemaVersion: 2, source: 'Google Sheets / News', news};
}

// Keep title recognition in sync with the fallback for older JSON in seminar.js.
function classifyNewsSeminar_(titleEn, titleJa) {
  const classify = title => {
    const normalized = (title || '').normalize('NFKC').trim();
    if (/^(?:ARC[-–—\s]*BRES[\s:・·–—-]*)?(?:Center Seminar\b|(?:\d{4}\s*年度\s*)?(?:第\s*\d+\s*回\s*)?センターセミナー)/i.test(normalized)) return 'center-seminar';
    if (/^(?:ARC[-–—\s]*BRES[\s:・·–—-]*)?(?:Bioresources?\s*(?:&|and)\s*Environmental\s+Sciences?\s+Seminar\b|(?:第\s*\d+\s*回\s*)?生物資源環境学セミナー)/i.test(normalized)) return 'bioresource-seminar';
    return '';
  };

  const enSeries = classify(titleEn);
  const jaSeries = classify(titleJa);
  return enSeries && jaSeries && enSeries !== jaSeries ? '' : enSeries || jaSeries;
}

// Match the series prefix in either language.
function isSakuraReport_(titleEn, titleJa) {
  return [titleEn, titleJa].some(title =>
    /^(?:Sakura\s+Science(?:\s+Exchange)?\s+Program(?:me)?\b|さくらサイエンス(?:交流)?プログラム)/i
      .test((title || '').normalize('NFKC').trim()));
}

function cellText_(value) {
  return value == null ? '' : String(value).trim();
}

function newsDate_(value, column, timeZone, displayValue) {
  let iso = cellText_(value);
  if (value instanceof Date && Number.isFinite(value.getTime())) {
    // Preserve the calendar date shown in Sheets without converting its time zone.
    const displayed = cellText_(displayValue);
    if (isIsoNewsDate_(displayed)) return displayed;

    const zone = typeof timeZone === 'string' && timeZone.trim() ? timeZone.trim() : NEWS_TIME_ZONE;
    try {
      iso = Utilities.formatDate(value, zone, 'yyyy-MM-dd');
    } catch (error) {
      if (zone === NEWS_TIME_ZONE) throw error;
      iso = Utilities.formatDate(value, NEWS_TIME_ZONE, 'yyyy-MM-dd');
    }
  }
  if (isIsoNewsDate_(iso)) return iso;
  throw new Error(column + ' must be a date in YYYY-MM-DD format.');
}

function isIsoNewsDate_(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function newsUrl_(value) {
  const url = cellText_(value);
  if (!url) return '';
  const webUrl = /^https?:\/\/(?:[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?|\[[a-f0-9:]+\])(?::[1-9]\d{0,4})?(?:[/?#][^\s\\]*)?$/i;
  if (webUrl.test(url)) return url;

  // Site attachments can be addressed relative to index.html and news.html.
  const match = /^(files\/[^?#]+)(#[^\s\\]*)?$/.exec(url);
  if (match) {
    let parts = [];
    try { parts = match[1].split('/').map(part => decodeURIComponent(part)); } catch (error) { /* validation below */ }
    if (parts.length > 1 && parts.every(part => part && part !== '.' && part !== '..' && !/[:/\\\x00-\x1f\x7f]/.test(part))) {
      return parts.map(part => encodeURIComponent(part)).join('/') + (match[2] || '');
    }
  }
  throw new Error('url must be blank, a complete HTTP(S) link, or files/filename.pdf.');
}

function newsId_(key) {
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, key, Utilities.Charset.UTF_8);
  const prefix = digest.slice(0, 8).map(byte => (byte & 255).toString(16).padStart(2, '0')).join('');
  return 'news-' + prefix;
}
