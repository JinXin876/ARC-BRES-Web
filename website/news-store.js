// Both files are generated from the same workbook. HTTP uses JSON; file:// uses JS.
let newsRecords = window.arcNewsFallback?.news || [];
let newsDataSource = 'snapshot';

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

function validNewsDataset(data) {
  if (data?.schemaVersion !== 2 || !Array.isArray(data.news)) return false;
  const ids = new Set();
  return data.news.every(record => {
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

async function loadNewsData() {
  if (location.protocol === 'file:') return;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch('data/news.json', { cache: 'no-store', signal: controller.signal });
    if (!response.ok) throw new Error('News JSON: HTTP ' + response.status);
    const data = await response.json();
    if (!validNewsDataset(data)) throw new Error('Invalid News dataset');
    newsRecords = data.news;
    newsDataSource = 'json';
  } catch (error) {
    console.warn('Using the generated local news snapshot.', error);
  } finally { clearTimeout(timeout); }
}
