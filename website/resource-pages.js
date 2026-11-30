// ARC-BRES equipment inventory dated 1 April 2026.
const sharedInstruments = [
  ["Ultracentrifuge","超遠心機","Beckman Optima L-80","y","B737","小島"],
  ["Stable isotope mass spectrometer","安定同位体質量分析装置","Thermo Fisher Delta Plus","y","B338","則定"],
  ["Stable isotope mass spectrometer","安定同位体質量分析装置","Thermo Fisher Delta V Advantage","y","B338","則定"],
  ["Portable fluorometer","ポータブル蛍光測定器","Walz MINI-PAM","y","431","小島"],
  ["Pressure chamber","プレッシャーチャンバー","Soilmoisture Plant Water Status Console","y","B737","小島"],
  ["Micro-ultracentrifuge","微量超遠心機","Beckman Optima TLX","t","226","津釜"],
  ["Micro-ultracentrifuge","微量超遠心機","Beckman Optima TLX","y","B737","小島"],
  ["Fluorescence spectrophotometer","分光蛍光光度計","Hitachi F-2500","t","226","津釜"],
  ["ICP optical emission spectrometer","高周波誘導結合プラズマ発光分析装置","HORIBA ULTIMA-2","y","B338","則定"],
  ["Quantum sensors and logger","光量子センサー・読み取り装置","LI-COR Line Quantum Sensor, Quantum Sensor, LI-1500","t","227","鴨下"],
  ["Profile probe","プロファイルプローブ","Delta-T Devices PR1 (40 cm, 1 m)","t","227","鴨下"],
  ["Infrared thermometer","赤外線温度計","NEC TH6300","t","227","鴨下"],
  ["Particle delivery system","遺伝子導入装置","Bio-Rad PDS-1000","t","226","津釜"],
  ["Real-time PCR system","リアルタイムPCRシステム","Applied Biosystems StepOne-01-SP1","t","226","津釜"],
  ["Microbalance","微量電子天秤","Mettler Toledo MT5","y","B338","則定"],
  ["Microbalance","微量電子天秤","Mettler Toledo XP6","y","B338","則定"],
  ["Microbalance","微量電子天秤","Mettler Toledo UMT2","t","223","練"],
  ["Seed refrigerator","種子保冷庫","Hitachi HTR-FF28T","t","227","鴨下"],
  ["Fume hood","ドラフトチャンバー","Yamato Scientific KFS-120","y","B338","則定"],
  ["Portable photosynthesis and transpiration system","携帯式光合成蒸散測定装置","LI-COR LI-6400","t","223","練"],
  ["Luminescence image analyzer","ルミノ・イメージアナライザー","GE Healthcare LAS 4000 mini","y","B737","小島"],
  ["Luminescence image analyzer","ルミノ・イメージアナライザー","GE Healthcare LAS 4000 mini","t","226","津釜"],
  ["Root image analysis system","根系画像解析システム","Regent WinRhizo LA2400","t","227","鴨下"],
  ["Digital soil penetrometer","デジタル貫入式土壌硬度計","Daiki Rika DIK-5532","t","227","鴨下"],
  ["Water potential measurement system with external chamber","水ポテンシャル測定装置（外付けチャンバー取付仕様）","PMS Instrument Model 600","t","227","鴨下"],
  ["Workstation","ワークステーション","Dell Precision 7920 Tower","t","211","津釜"],
  ["Workstation","ワークステーション","Iiyama STYLE-Q4TZ-LCRT3W-RVX","t","211","津釜"],
  ["Fluorescence microscopy image analysis system","蛍光顕微鏡画像解析システム","Leica THUNDER","t","223","津釜"],
  ["Bead cell disruptor","ビーズ式細胞破砕装置","TOMY MS-100R","t","226","津釜"],
];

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

function publicationsMarkup(copy) {
  return `
    <article class="wrap publication-feature">
      <div class="publication-cover">
        <img src="assets/book.jpg" width="200" height="284" alt="">
      </div>
      <div class="publication-copy">
        <h2>${copy.bookTitle}</h2>
        <p class="publication-subtitle">${copy.bookSubtitle}</p>
        <p>${copy.bookSummary}</p>
        <p>${copy.editor}</p>
        <p class="resource-note">${copy.publisher} · 2013 · ${copy.language}<br>ISBN 978-4-13-071106-7</p>
        <div class="publication-links">
          <a class="textlink" href="${resourceDocumentBase}2020/04/anesc_book_01_index.pdf">${copy.contents}<span aria-hidden="true">↗</span></a>
          <a class="textlink" href="${resourceDocumentBase}2020/04/anesc_book_01_writer.pdf">${copy.contributors}<span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </article>
    <section class="wrap publication-parts" aria-labelledby="book-parts">
      <h2 id="book-parts">${copy.inside}</h2>
      <ol>${copy.parts.map(part => `<li>${part}</li>`).join('')}</ol>
    </section>`;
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
    ${instruments ? instrumentsMarkup(lang, copy) : publicationsMarkup(copy)}`;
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
