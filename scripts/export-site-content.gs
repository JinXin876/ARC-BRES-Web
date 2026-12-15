const NEWS_COLUMNS = ['startDate', 'endDate', 'titleEn', 'titleJa', 'summaryEn', 'summaryJa', 'url'];
const NEWS_TIME_ZONE = 'Asia/Tokyo';

function onOpen() {
  SpreadsheetApp.getUi().createMenu('ARC-BRES')
    .addItem('Export site-content.json', 'showSiteExport')
    .addItem('Publish site-content.json to GitHub', 'publishSiteContentToGitHub')
    .addToUi();
}

function showSiteExport() {
  const dialog = HtmlService.createHtmlOutput(`<!doctype html>
<meta charset="utf-8">
<style>body{font:15px/1.5 Arial,sans-serif;color:#174a37;padding:12px}pre{white-space:pre-wrap;color:#921e1e}</style>
<p id="status" role="status">Validating the content sheets…</p>
<a id="download" download="site-content.json" hidden>Download site-content.json</a>
<pre id="errors" role="alert"></pre>
<script>
const statusMessage = document.getElementById('status');
google.script.run.withSuccessHandler(json => {
  const link = document.getElementById('download');
  link.href = URL.createObjectURL(new Blob([json], {type:'application/json;charset=utf-8'}));
  link.hidden = false;
  statusMessage.textContent = 'Save the file in website/data/.';
}).withFailureHandler(error => {
  statusMessage.textContent = 'Correct the highlighted rows in the message below and run the export again.';
  document.getElementById('errors').textContent = error.message;
}).exportSiteJson();
</script>`);
  SpreadsheetApp.getUi().showModalDialog(dialog.setWidth(530).setHeight(290), 'Export ARC-BRES site content');
}

function exportSiteJson() {
  return serializeSiteContent_(SpreadsheetApp.getActiveSpreadsheet());
}

function serializeSiteContent_(spreadsheet) {
  return JSON.stringify(buildSiteDataset_(spreadsheet), null, 2) + '\n';
}

function publishSiteContentToGitHub() {
  const ui = SpreadsheetApp.getUi();
  let message;
  try {
    message = publishSiteContent_(false);
  } catch (error) {
    message = 'Unable to publish site-content.json.\n\n' + error.message;
  }
  ui.alert(message);
}

function publishSiteContentOnSchedule() {
  console.log(publishSiteContent_(true));
}

function publishSiteContent_(scheduled) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) {
    throw new Error('A publish is already in progress. Try again when it finishes.');
  }
  try {
    const properties = PropertiesService.getScriptProperties().getProperties();
    const settings = githubSiteSettings_(properties);
    let spreadsheet;
    if (scheduled) {
      const spreadsheetId = cellText_(properties.ARC_BRES_SPREADSHEET_ID);
      if (!/^[\w-]+$/.test(spreadsheetId)) {
        throw new Error('Set ARC_BRES_SPREADSHEET_ID to the spreadsheet ID in Apps Script project properties.');
      }
      spreadsheet = SpreadsheetApp.openById(spreadsheetId);
    } else {
      spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    }
    const result = writeGitHubSiteContent_(settings, serializeSiteContent_(spreadsheet));
    const destination = settings.repo + '\n' + settings.branch + ' · ' + settings.path;
    return result.changed
      ? 'Published site-content.json.\n\n' + destination + '\nCommit ' + result.commit
      : 'The GitHub file already matches the spreadsheet.\n\n' + destination;
  } finally {
    lock.releaseLock();
  }
}

function githubSiteSettings_(properties) {
  const repo = cellText_(properties.ARC_BRES_GITHUB_REPO);
  const branch = cellText_(properties.ARC_BRES_GITHUB_BRANCH);
  const path = cellText_(properties.ARC_BRES_GITHUB_PATH);
  const token = cellText_(properties.ARC_BRES_GITHUB_TOKEN);
  if (!/^[a-z0-9-]+\/[a-z0-9_.-]+$/i.test(repo)) {
    throw new Error('Set ARC_BRES_GITHUB_REPO to owner/repository in Apps Script project properties.');
  }
  if (!branch) throw new Error('Set ARC_BRES_GITHUB_BRANCH to the destination branch, such as main.');
  if (!/^(?:[\w-][\w.-]*\/)*site-content\.json$/.test(path)) {
    throw new Error('Set ARC_BRES_GITHUB_PATH to a repository path ending in site-content.json.');
  }
  if (!token) throw new Error('Set ARC_BRES_GITHUB_TOKEN in Apps Script project properties.');
  return {repo, branch, path, token};
}

function writeGitHubSiteContent_(settings, json) {
  const path = settings.path.split('/').map(encodeURIComponent).join('/');
  const endpoint = 'https://api.github.com/repos/' + settings.repo + '/contents/' + path;
  const request = {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: 'Bearer ' + settings.token,
      'X-GitHub-Api-Version': '2026-03-10',
    },
    muteHttpExceptions: true,
    followRedirects: false,
  };
  const content = Utilities.base64Encode(json, Utilities.Charset.UTF_8);
  const current = UrlFetchApp.fetch(endpoint + '?ref=' + encodeURIComponent(settings.branch), request);
  const status = current.getResponseCode();
  const payload = {message: 'Update ARC-BRES site content', branch: settings.branch, content};
  if (status === 200) {
    const file = JSON.parse(current.getContentText());
    if (file.type !== 'file' || !file.sha) throw new Error('The GitHub destination is not a file.');
    if (file.encoding === 'base64' && String(file.content).replace(/\s+/g, '') === content) {
      return {changed: false};
    }
    payload.sha = file.sha;
  } else if (status !== 404) {
    throw new Error('GitHub could not read the destination (HTTP ' + status + '). Check the repository, branch and token permissions.');
  }
  const saved = UrlFetchApp.fetch(endpoint, {
    ...request, method: 'put', contentType: 'application/json', payload: JSON.stringify(payload),
  });
  const savedStatus = saved.getResponseCode();
  if (savedStatus === 409) throw new Error('The destination changed during publication. Check GitHub and publish again.');
  if (savedStatus !== 200 && savedStatus !== 201) {
    throw new Error('GitHub did not accept the commit (HTTP ' + savedStatus + '). Check the branch, token permissions and branch rules.');
  }
  return {changed: true, commit: JSON.parse(saved.getContentText()).commit.sha};
}

function buildSiteDataset_(spreadsheet) {
  const zone = spreadsheet.getSpreadsheetTimeZone();
  const datedTabs = {
    news: 'News', events: 'Events', sakura: 'Sakura Science',
    bioresource: 'Bioresource Seminar', center: 'Center Seminar',
  };
  const data = {schemaVersion: 3};
  for (const [key, tab] of Object.entries(datedTabs)) {
    const range = siteSheetRange_(spreadsheet, tab);
    const values = range.getValues();
    try {
      data[key] = buildNewsDataset_(values, zone, range.getDisplayValues(), key === 'sakura').news;
    } catch (error) { throw new Error(tab + ': ' + error.message); }
  }
  const ids = new Set();
  data.partners = siteRows_(spreadsheet, 'Partners', 'id country countryJa name nameJa category categoryJa x y color', row => {
    if (!/^[\w-]+$/.test(row.id) || ids.has(row.id)) throw new Error('Enter a unique id using letters, numbers, hyphens or underscores.');
    ids.add(row.id);
    if (!row.name || !row.country) throw new Error('Enter name and country.');
    const {x,y,...partner} = row;
    if ((x === '') !== (y === '')) throw new Error('Enter both map coordinates or leave both blank.');
    if (x !== '' && (![Number(x),Number(y)].every(Number.isFinite) || Number(x)<0 || Number(x)>503 || Number(y)<0 || Number(y)>578)) throw new Error('Map coordinates must be within 503 × 578.');
    if (partner.color && !/^#[0-9a-f]{6}$/i.test(partner.color)) throw new Error('Use a color such as #2B7280.');
    return {...partner, color: partner.color || '#2B7280', ...(x !== '' ? {x:Number(x),y:Number(y)} : {})};
  });
  data.instruments = siteRows_(spreadsheet, 'Shared Instruments', 'nameEn nameJa model campus room contact', row => {
    if (!row.nameEn && !row.nameJa) throw new Error('Enter an instrument name.');
    if (!/^(yayoi|tanashi)$/i.test(row.campus)) throw new Error('Campus must be Yayoi or Tanashi.');
    return row;
  });
  const publicationsTab = spreadsheet.getSheetByName('Book Publications') ? 'Book Publications' : 'Publications';
  data.publications = siteRows_(spreadsheet, publicationsTab, 'titleEn titleJa subtitleEn subtitleJa summaryEn summaryJa editorEn editorJa publisherEn publisherJa year languageEn languageJa isbn image url contentsUrl contributorsUrl partsEn partsJa', row => {
    if (!row.titleEn && !row.titleJa) throw new Error('Enter a title.');
    if (row.year && !/^\d{4}$/.test(row.year)) throw new Error('Enter a four-digit year.');
    for (const field of ['url','contentsUrl','contributorsUrl']) row[field] = newsUrl_(row[field]);
    if (row.image && !/^assets\/[\w./-]+$/i.test(row.image)) row.image = newsUrl_(row.image);
    if (row.image.split('/').includes('..')) throw new Error('Enter a public image URL or a path inside assets/.');
    return row;
  });
  data.staff = buildStaffDataset_(spreadsheet);
  data.seminarDetails = buildSeminarDetails_(spreadsheet);
  const detailIds = new Set(data.seminarDetails.map(detail => detail.id));
  for (const [key, tab] of Object.entries(datedTabs)) {
    for (const event of data[key]) {
      const detailId = seminarDetailId_(event.url);
      if (detailId && !detailIds.has(detailId)) {
        throw new Error(tab + ': No Seminar Details entry for "' + detailId + '" (' + event.titleEn + ').');
      }
    }
  }
  return data;
}

function buildSeminarDetails_(spreadsheet) {
  const byId = new Map();
  const legacyUrls = new Set();
  const details = siteRows_(spreadsheet, 'Seminar Details', 'id series date time titleEn titleJa venueEn venueJa descriptionEn descriptionJa flyerUrl legacyUrl', row => {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.id) || byId.has(row.id)) {
      throw new Error('Enter a unique id using lowercase letters, numbers and hyphens.');
    }
    if (!['bioresource', 'center'].includes(row.series)) throw new Error('Series must be bioresource or center.');
    if (!isIsoNewsDate_(row.date)) throw new Error('Enter a date in YYYY-MM-DD format.');
    if (!row.titleEn && !row.titleJa) throw new Error('Enter a title in at least one language.');
    if (row.flyerUrl) {
      row.flyerUrl = newsUrl_(row.flyerUrl);
      if (!/\.pdf$/i.test(row.flyerUrl.split(/[?#]/, 1)[0])) throw new Error('Flyer URL must link to a PDF.');
    }
    if (row.legacyUrl) {
      if (!/^https?:\/\//i.test(row.legacyUrl)) throw new Error('Legacy URL must be a complete HTTP(S) link.');
      row.legacyUrl = newsUrl_(row.legacyUrl);
      if (legacyUrls.has(row.legacyUrl)) throw new Error('Legacy URL is already used by another detail row.');
      legacyUrls.add(row.legacyUrl);
    }
    const detail = {...row, talks: []};
    byId.set(detail.id, detail);
    return detail;
  });
  siteRows_(spreadsheet, 'Seminar Talks', 'seminarId speakerEn speakerJa affiliationEn affiliationJa topicEn topicJa', row => {
    const detail = byId.get(row.seminarId);
    if (!detail) throw new Error('seminarId must match an id in Seminar Details.');
    if (!row.speakerEn && !row.speakerJa) throw new Error('Enter a speaker in at least one language.');
    if (!row.topicEn && !row.topicJa) throw new Error('Enter a talk topic in at least one language.');
    const {seminarId, ...talk} = row;
    detail.talks.push(talk);
  });
  return details;
}

function seminarDetailId_(url) {
  const match = /^bioresource-seminar-detail\.html\?session=([a-z0-9]+(?:-[a-z0-9]+)*)(?:&lang=(?:en|ja))?$/.exec(url);
  return match ? match[1] : '';
}

function buildStaffDataset_(spreadsheet) {
  const divisions = ['director', 'bio-environmental-assessment', 'biological-resources-development',
    'campus-wide-collaboration', 'interorganizational-collaboration'];
  const people = new Map();
  const staff = siteRows_(spreadsheet, 'Staff', 'id division nameEn nameJa roleEn roleJa affiliationEn affiliationJa campus photo labUrl email phone fax', row => {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.id) || people.has(row.id)) {
      throw new Error('Enter a unique id, such as first-last, using lowercase letters, numbers and hyphens.');
    }
    if (!divisions.includes(row.division)) throw new Error('Choose a valid division.');
    if (!row.nameEn && !row.nameJa) throw new Error('Enter a name in at least one language.');
    if (row.campus && !/^(yayoi|tanashi)$/i.test(row.campus)) throw new Error('Campus must be Yayoi, Tanashi, or blank.');
    if (row.campus && !row.affiliationEn && !row.affiliationJa) throw new Error('Enter the laboratory name for the selected campus.');
    if (row.labUrl && !/^https?:\/\//i.test(newsUrl_(row.labUrl))) throw new Error('Lab URL must be a complete HTTP(S) link.');
    if (row.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) throw new Error('Enter an email address.');
    const person = {...row, campus: row.campus.toLowerCase(), photo: staffPhotoUrl_(row.photo), sections: []};
    people.set(person.id, person);
    return person;
  });
  siteRows_(spreadsheet, 'Staff Profiles', 'staffId language type heading text', row => {
    const person = people.get(row.staffId);
    if (!person) throw new Error('staffId must match an id in the Staff tab.');
    if (!['en', 'ja'].includes(row.language)) throw new Error('Language must be en or ja.');
    if (!['text', 'list', 'lab'].includes(row.type)) throw new Error('Type must be text, list or lab.');
    if (!row.text) throw new Error('Enter the section text.');
    if (row.type === 'lab' && person.sections.some(s => s.type === 'lab' && s.language === row.language)) {
      throw new Error('Use one lab section per person and language.');
    }
    person.sections.push({
      language: row.language, type: row.type, heading: row.heading,
      lines: row.text.split(/\r?\n/).map(cellText_).filter(Boolean),
    });
  });
  return staff;
}

function staffPhotoUrl_(photo) {
  if (!photo) return '';
  if (/^[^/\\:?#%\x00-\x1f\x7f]+\.(?:avif|gif|jpe?g|png|webp)$/i.test(photo)) {
    return 'assets/people/' + encodeURIComponent(photo);
  }
  if (/^assets\/(?:[\w-]+\/)*[\w.-]+\.(?:avif|gif|jpe?g|png|webp)$/i.test(photo)) return photo;
  if (/^https?:\/\//i.test(photo)) return newsUrl_(photo);
  throw new Error('Enter an image filename such as first-last.jpg, an image path under assets/, or a public HTTP(S) URL.');
}

function siteSheetRange_(spreadsheet, name) {
  const sheet = spreadsheet.getSheetByName(name);
  if (!sheet) throw new Error('Missing sheet: ' + name);
  return sheet.getDataRange();
}

function siteRows_(spreadsheet, name, fields, convert) {
  const [headers, ...rows] = siteSheetRange_(spreadsheet, name).getDisplayValues();
  const columns = fields.split(' ').map(field => {
    const column = headers.indexOf(field);
    if (column < 0 || column !== headers.lastIndexOf(field)) throw new Error(name + ': Missing or repeated column ' + field + '.');
    return [field,column];
  });
  return rows.flatMap((cells, index) => {
    const row = Object.fromEntries(columns.map(([field,column]) => [field,cellText_(cells[column])]));
    if (Object.values(row).every(value => !value)) return [];
    try { return [convert(row)]; }
    catch (error) { throw new Error(name + ' row ' + (index + 2) + ': ' + error.message); }
  });
}

function buildNewsDataset_(values, timeZone, displayValues = [], allowYear = false) {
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
      const year = cellText_(cells.startDate);
      const yearOnly = allowYear && /^\d{4}$/.test(year);
      if (yearOnly && cellText_(cells.endDate)) throw new Error('Leave endDate blank for a year-only report.');
      const startDate = yearOnly ? year + '-01-01' : newsDate_(cells.startDate, 'startDate', timeZone, displayedRow[startColumn]);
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
        ...(yearOnly ? {yearOnly:true} : {}),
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
  if (seminarDetailId_(url)) return url;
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
  throw new Error('url must be blank, a complete HTTP(S) link, files/filename.pdf, or bioresource-seminar-detail.html?session=id.');
}

function newsId_(key) {
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, key, Utilities.Charset.UTF_8);
  const prefix = digest.slice(0, 8).map(byte => (byte & 255).toString(16).padStart(2, '0')).join('');
  return 'news-' + prefix;
}

