// Update this URL after publishing papers.json to GitHub. The bundled copy is used locally.
const PAPERS_CONTENT_URL = 'data/papers.json';
const paperResearchers = {
  'masafumi-inoue': 'inoue_masafumi',
  'akihiko-kamoshita': 'akamoshita',
  'mitsunori-iwataki': 'miwataki',
  'chunlan-lian': 'forest_symbiology',
  'mariko-norisada': 'mariko_norisada',
  'daisuke-tsugama': 'tsugama',
};
let paperRecords = null;

function paperResearcherId(id) { return paperResearchers[id] || ''; }

async function loadPapersData() {
  try {
    const response = await fetch(PAPERS_CONTENT_URL, {cache: 'no-store'});
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    if (!Array.isArray(data.papers)) throw new Error('Invalid papers data');
    paperRecords = data.papers;
  } catch (error) {
    console.warn('Could not load papers.', error);
  }
}

function paperArray(value) {
  if (Array.isArray(value)) return value;
  if (!value) return [];
  try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : []; }
  catch { return []; }
}

function paperTitle(value) {
  return String(value).split(/(<\/?(?:i|b|sup|sub|inf|scp)\s*>)/i).map(part => {
    const tag = /^<(\/?)\s*(i|b|sup|sub|inf|scp)\s*>$/i.exec(part);
    if (tag) {
      const name = tag[2].toLowerCase();
      const safeName = name === 'inf' ? 'sub' : name === 'scp' ? 'span' : name;
      const className = name === 'scp' && !tag[1] ? ' class="paper-small-caps"' : '';
      return '<' + tag[1] + safeName + className + '>';
    }
    return newsEscape(part);
  }).join('');
}

function papersMarkup(profile, lang) {
  const ja = lang === 'ja';
  const heading = ja ? '論文一覧' : 'Papers';
  if (!paperRecords) return `<section class="papers-list"><h2>${heading}</h2><p>${ja ? '論文情報を読み込めませんでした。' : 'Paper information could not be loaded.'}</p></section>`;
  const records = paperRecords.filter(p => p.researcher_id === paperResearcherId(profile.id) && p.display === 'disclosed')
    .sort((a, b) => String(b.publication_date || '').localeCompare(String(a.publication_date || '')));
  const params = new URLSearchParams(location.search);
  const page = Math.max(1, Math.min(Math.ceil(records.length / 20) || 1, Number.parseInt(params.get('paper-page'), 10) || 1));
  const items = records.slice((page - 1) * 20, page * 20).map(p => {
    const title = (ja ? p['paper_title.ja'] || p['paper_title.en'] : p['paper_title.en'] || p['paper_title.ja']) || '';
    const authors = paperArray((ja ? p['authors.ja'] || p['authors.en'] : p['authors.en'] || p['authors.ja'])).map(a => typeof a === 'string' ? a : a.name).filter(Boolean).join(', ');
    const journal = (ja ? p['publication_name.ja'] || p['publication_name.en'] : p['publication_name.en'] || p['publication_name.ja']) || '';
    const doi = paperArray(p['identifiers.doi'])[0];
    const url = typeof doi === 'string' && /^10\.\d{4,9}\/\S+$/i.test(doi) ? 'https://doi.org/' + encodeURI(doi) : '';
    const titleText = paperTitle(title);
    return `<li class="paper-item"><h3>${url ? `<a href="${newsEscape(url)}">${titleText}</a>` : titleText}</h3>${authors ? `<p>${newsEscape(authors)}</p>` : ''}<p>${newsEscape([journal, p.publication_date].filter(Boolean).join(' · '))}</p></li>`;
  }).join('');
  const link = number => `staff-profile.html?person=${encodeURIComponent(profile.id)}&amp;lang=${lang}&amp;view=papers&amp;paper-page=${number}`;
  const pages = Math.ceil(records.length / 20);
  return `<section class="papers-list"><div class="papers-heading"><h2>${heading}</h2><span>${records.length} ${ja ? '件' : 'papers'}</span></div>${items ? `<ol>${items}</ol>` : `<p>${ja ? '論文はありません。' : 'No papers are available.'}</p>`}${pages > 1 ? `<nav class="papers-pagination" aria-label="${ja ? 'ページ' : 'Pagination'}">${page > 1 ? `<a href="${link(page - 1)}">${ja ? '前へ' : 'Previous'}</a>` : ''}<span>${page} / ${pages}</span>${page < pages ? `<a href="${link(page + 1)}">${ja ? '次へ' : 'Next'}</a>` : ''}</nav>` : ''}<p class="papers-credit">Powered by researchmap</p></section>`;
}
