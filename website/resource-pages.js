const resourcePageCopy = {
  en: {
    instruments: 'Shared instruments', books: 'Books & publications', home: 'Home', resources: 'Resources',
    instrumentIntro: 'Find shared research equipment at Yayoi and Tanashi by instrument name, model or campus.',
    bookIntro: 'Books from ARC-BRES on bioresources and the environment.',
    inventory: 'Equipment directory', dated: 'Inventory dated 1 April 2026',
    search: 'Search by instrument or model', campus: 'Campus', all: 'All campuses',
    yayoi: 'Yayoi', tanashi: 'Tanashi', manager: 'Contact', none: 'No instruments match your search.',
    count: n => n + (n === 1 ? ' entry' : ' entries'),
    yayoiBuilding: 'Faculty of Agriculture Building 7', tanashiBuilding: 'Main Building',
    access: 'Rules and access', researcherRules: 'Rules for registered researchers (PDF, Japanese)',
    instrumentRules: 'Shared equipment rules (PDF, Japanese)',
    bookTitle: 'Bioresources and environmental sciences in Asia',
    bookSubtitle: 'Towards a sustainable society',
    bookSummary: 'ARC-BRES researchers examine how biological resources can be used sustainably across Asia. Chapters range from forest restoration and biodiversity in farming to genetic resources, rice production and coastal conservation.',
    editor: 'Edited by the Asian Research Center for Bioresource and Environmental Sciences, The University of Tokyo.',
    publisher: 'University of Tokyo Press', language: 'Japanese', contents: 'Table of contents (PDF, Japanese)',
    contributors: 'Contributors (PDF, Japanese)', inside: 'Inside the book',
    parts: ['Bioresources and sustainable societies', 'Bioresources as genetic resources', 'Sustainable use of bioresources'],
  },
  ja: {
    instruments: '共同利用研究機器', books: '書籍案内', home: 'ホーム', resources: '研究・教育リソース',
    instrumentIntro: '弥生・田無キャンパスの共同利用研究機器を、機器名、型式、キャンパスで探せます。',
    bookIntro: 'ARC-BRESの生物資源と環境に関する刊行物をご紹介します。',
    inventory: '共同利用研究機器一覧', dated: '2026年4月1日現在',
    search: '機器名・型式などで検索', campus: 'キャンパス', all: 'すべてのキャンパス',
    yayoi: '弥生', tanashi: '田無', manager: '管理担当者', none: '条件に一致する機器はありません。',
    count: n => n + '件',
    yayoiBuilding: '農学部7号館', tanashiBuilding: '本館',
    access: '利用に関する内規', researcherRules: '登録研究員の受入れに関する内規（PDF）',
    instrumentRules: '共同利用機器の管理に関する内規（PDF）',
    bookTitle: 'アジアの生物資源環境学', bookSubtitle: '持続可能な社会をめざして',
    bookSummary: 'アジアの生物資源を持続的に利用するための課題を、ARC-BRESの研究者がさまざまなフィールドから考えます。森林再生、農業と生物多様性、遺伝資源、稲作、沿岸環境の保全などを取り上げます。',
    editor: '東京大学アジア生物資源環境研究センター 編',
    publisher: '東京大学出版会', language: '日本語', contents: '目次（PDF）',
    contributors: '執筆者一覧（PDF）', inside: '本書の構成',
    parts: ['生物資源の多面性と持続的社会', '遺伝資源としての生物資源', '生物資源の持続的利用'],
  },
};

const resourceDocumentBase = 'https://www.anesc.u-tokyo.ac.jp/anescwp/wp-content/uploads/';

function instrumentsMarkup(lang, copy) {
  return `
    <div class="wrap resource-reading">
      <section aria-labelledby="inventory-heading">
        <h2 id="inventory-heading">${copy.inventory}</h2>
        <p class="resource-note">${copy.dated}</p>
        <div class="instrument-filters">
          <label>${copy.search}<input id="instrument-search" type="search"></label>
          <label>${copy.campus}<select id="instrument-campus">
            <option value="">${copy.all}</option>
            <option value="y">${copy.yayoi}</option>
            <option value="t">${copy.tanashi}</option>
          </select></label>
        </div>
        <p id="instrument-count" class="resource-note" role="status">${copy.count(sharedInstruments.length)}</p>
        <ul class="instrument-list">
          ${sharedInstruments.map(([en, ja, model, campus, room, manager], index) => {
            const place = campus === 'y' ? [copy.yayoi, copy.yayoiBuilding] : [copy.tanashi, copy.tanashiBuilding];
            return `<li data-instrument="${index}">
              <h3>${lang === 'ja' ? ja : en}</h3>
              <p>${model}</p>
              <p class="instrument-location">${[...place, room].join(' · ')} <span>${copy.manager} ${manager}</span></p>
            </li>`;
          }).join('')}
        </ul>
      </section>
      <aside class="news-series resource-aside">
        <h2>${copy.access}</h2>
        <a href="${resourceDocumentBase}2021/04/researcher.pdf">${copy.researcherRules} <span aria-hidden="true">↗</span></a>
        <a href="${resourceDocumentBase}2021/04/instruments.pdf">${copy.instrumentRules} <span aria-hidden="true">↗</span></a>
      </aside>
    </div>`;
}

function publicationsMarkup(lang, copy) {
  const books = siteContent.publications || [];
  const text = (book, key) => newsEscape(newsField(book, key, lang));
  return books.map(book => {
    const link = (url, label) => url ? `<a class="textlink" href="${newsEscape(url)}">${label}<span aria-hidden="true">↗</span></a>` : '';
    const parts = newsField(book, 'parts', lang).split(/\r?\n/).filter(Boolean);
    return `
    <article class="wrap publication-feature">
      <div class="publication-cover">${book.image ? `<img src="${newsEscape(book.image)}" width="200" height="284" alt="">` : ''}</div>
      <div class="publication-copy">
        <h2>${text(book,'title')}</h2>
        <p class="publication-subtitle">${text(book,'subtitle')}</p>
        <p>${text(book,'summary')}</p>
        <p>${text(book,'editor')}</p>
        <p class="resource-note">${[text(book,'publisher'),newsEscape(book.year),text(book,'language')].filter(Boolean).join(' · ')}${book.isbn ? '<br>ISBN ' + newsEscape(book.isbn) : ''}</p>
        <div class="publication-links">${link(book.url, lang==='ja'?'詳細を見る':'View publication')}${link(book.contentsUrl,copy.contents)}${link(book.contributorsUrl,copy.contributors)}</div>
        ${parts.length ? `<h3>${copy.inside}</h3><ol>${parts.map(part=>`<li>${newsEscape(part)}</li>`).join('')}</ol>` : ''}
      </div>
    </article>`;
  }).join('');
}

function resourcePageMarkup(page, lang) {
  const copy = resourcePageCopy[lang];
  const instruments = page === 'instruments';
  const home = 'index.html?lang=' + lang;
  return `
    <nav class="wrap news-breadcrumb" aria-label="${lang === 'ja' ? 'パンくずリスト' : 'Breadcrumb'}">
      <a href="${home}">${copy.home}</a><span aria-hidden="true">/</span>
      <a href="${home}#resources">${copy.resources}</a><span aria-hidden="true">/</span>
      <span aria-current="page">${copy[page]}</span>
    </nav>
    <section class="wrap resource-masthead">
      <div><h1>${copy[page]}</h1><p>${instruments ? copy.instrumentIntro : copy.bookIntro}</p></div>
      ${icons[instruments ? 1 : 2]}
    </section>
    ${instruments ? instrumentsMarkup(lang, copy) : publicationsMarkup(lang, copy)}`;
}

function initInstruments(lang) {
  const search = document.getElementById('instrument-search');
  const campus = document.getElementById('instrument-campus');
  const count = document.getElementById('instrument-count');
  const rows = document.querySelectorAll('[data-instrument]');
  const copy = resourcePageCopy[lang];
  const normalize = text => text.normalize('NFKC').toLowerCase();

  function applyFilters() {
    const terms = normalize(search.value).trim().split(/\s+/);
    let visible = 0;
    for (const row of rows) {
      const item = sharedInstruments[Number(row.dataset.instrument)];
      const searchable = normalize(item.join(' '));
      const matches = (!campus.value || item[3] === campus.value) && terms.every(term => searchable.includes(term));
      row.hidden = !matches;
      if (matches) visible++;
    }
    count.textContent = visible ? copy.count(visible) : copy.none;
  }

  search.addEventListener('input', applyFilters);
  campus.addEventListener('change', applyFilters);
}
