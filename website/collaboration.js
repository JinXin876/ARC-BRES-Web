const sakuraReports = [
  [2019, 'Research exchange and field visits', '共同研究とフィールド見学', '/en/report/2019/k_vol022.html'],
  [2018, 'Introductory course in bioresources and environmental science', '生物資源環境学入門コース', '/en/report/2018/k_vol026.html'],
  [2017, 'Training and exchange for young researchers', 'アジアの若手研究者との研修・交流', '/en/report/2017/vol40.html'],
  [2016, 'Field diversity and research in Asia', 'アジアのフィールドの多様性と研究', '/report/2016/k_vol251.html'],
  [2015, 'Exchange with young researchers from five countries', 'アジア5か国の若手人材との交流', '/report/2015/k_vol264.html'],
];

const trainingSessions = [
  [2018, 'University of Malaya', 'マラヤ大学', 'Malaysia', 'マレーシア'],
  [2017, 'The University of Tokyo, Kashiwa Campus', '東京大学 柏キャンパス', 'Japan', '日本'],
  [2016, 'National University of Singapore', 'シンガポール国立大学', 'Singapore', 'シンガポール'],
  [2014, 'University of Malaya', 'マラヤ大学', 'Malaysia', 'マレーシア'],
];

const collaborationCopy = {
  en: {
    sakura: 'Through the Japan Science and Technology Agency’s Sakura Science Exchange Program, ARC-BRES invites young researchers and graduate students from Asia to exchange ideas and learn research methods in bioresources and environmental sciences.',
    training: 'ARC-BRES works with local research institutions and UNESCO’s Intergovernmental Oceanographic Commission through its WESTPAC Sub-Commission to organize training courses on harmful microalgae.',
    reports: 'Activity reports',
    courseArchive: 'Past courses',
    report: 'Read JST report',
    related: 'Explore international collaboration',
    home: 'Home',
    source: 'ARC-BRES source',
  },
  ja: {
    sakura: '科学技術振興機構（JST）のさくらサイエンスプログラムを通じて、ARC-BRESはアジアの若手研究者や大学院生を招へいし、生物資源環境学の研究手法を学びながら交流する機会を設けています。',
    training: 'ARC-BRESは、現地の研究機関およびユネスコ政府間海洋学委員会の西太平洋地域小委員会（WESTPAC）と協力し、有害微細藻類に関するトレーニングコースを開催しています。',
    reports: '活動報告',
    courseArchive: '過去の開催記録',
    report: 'JST活動報告',
    related: '国際連携の関連ページ',
    home: 'ホーム',
    source: 'ARC-BRES公式資料',
  },
};

const trainingSources = {
  en: 'https://www.anesc.u-tokyo.ac.jp/en/international-collaboration-research-capacity-strengthening/training-courses/',
  ja: 'https://www.anesc.u-tokyo.ac.jp/human-resource-development/training-course/',
};

function sakuraReportRows(lang, copy) {
  const ja = lang === 'ja';
  const sheetReports = latestNews().filter(record => record.sakuraReport ??
    // The same title rule supports snapshots generated before the GAS update.
    [record.titleEn, record.titleJa].some(title =>
      /^(?:Sakura\s+Science(?:\s+Exchange)?\s+Program(?:me)?\b|さくらサイエンス(?:交流)?プログラム)/i
        .test((title || '').normalize('NFKC').trim())));
  const sheetUrls = new Set(sheetReports.map(record => record.url));
  const reports = sheetReports.map(record => ({
    year: record.startDate.slice(0, 4),
    date: newsDates(record, lang),
    title: newsField(record, 'title', lang),
    summary: newsField(record, 'summary', lang),
    url: record.url,
    link: (ja ? '活動報告を読む' : 'Read activity report') + (record.format === 'pdf' ? ' (PDF)' : ''),
  }));
  for (const [year, en, jp, path] of sakuraReports) {
    const url = 'https://ssp.jst.go.jp' + path;
    if (sheetUrls.has(url)) continue;
    const reportLang = path.startsWith('/en/') ? 'en' : 'ja';
    const language = reportLang === lang ? '' : (ja ? '（英語）' : ' (Japanese)');
    reports.push({year, title: ja ? jp : en, url, reportLang, link: copy.report + language});
  }
  return reports.sort((a, b) => b.year - a.year).map(report => `
    <li>
      <span class="collaboration-year">${report.year}${ja ? (report.date ? '年' : '年度') : ''}</span>
      <div>
        <h3>${newsEscape(report.title)}</h3>
        ${report.date ? `<p>${report.date}</p>` : ''}
        ${report.summary ? `<p>${newsEscape(report.summary)}</p>` : ''}
        ${report.url ? `<a href="${newsEscape(report.url)}"${report.reportLang ? ` hreflang="${report.reportLang}"` : ''}>${report.link} <span aria-hidden="true">↗</span></a>` : ''}
      </div>
    </li>`).join('');
}

function collaborationRows(index, lang, copy) {
  const ja = lang === 'ja';
  if (index === 1) return sakuraReportRows(lang, copy);
  return trainingSessions.map(([year, en, jp, countryEn, countryJa]) => `
    <li>
      <span class="collaboration-year">${year}${ja ? '年' : ''}</span>
      <div><h3>${ja ? jp : en}</h3><p>${ja ? countryJa : countryEn}</p></div>
    </li>`).join('');
}

function collaborationMarkup(page, lang) {
  const index = collaborationPages.indexOf(page) + 1;
  const copy = collaborationCopy[lang];
  const labels = pnText[lang].links;
  const training = index === 2;
  const ja = lang === 'ja';
  const related = labels.map((title, i) => i === index ? '' : `
    <a href="${collaborationLink(i, lang)}">${title} <span aria-hidden="true">→</span></a>`).join('');

  return `
    <nav class="wrap news-breadcrumb" aria-label="${ja ? 'パンくずリスト' : 'Breadcrumb'}">
      <a href="index.html?lang=${lang}">${copy.home}</a><span aria-hidden="true">/</span>
      <a href="index.html?lang=${lang}#collaboration">${pnText[lang].title}</a><span aria-hidden="true">/</span>
      <span aria-current="page">${labels[index]}</span>
    </nav>
    <section class="wrap collaboration-masthead${training ? ' has-photo' : ''}${index === 1 ? ' is-sakura' : ''}">
      <div class="collaboration-intro">
        <h1>${labels[index]}</h1>
        <p>${training ? copy.training : copy.sakura}</p>
      </div>
      ${index === 1 ? '<img class="sakura-emblem" src="assets/sakura-blossom.svg" alt="" width="160" height="160">' : ''}
      ${training ? `<img src="assets/training.jpg" alt="${ja ? '講義を受ける研修参加者' : 'Training participants listening to a presentation'}" width="500" height="500">` : ''}
    </section>
    <div class="wrap collaboration-reading">
      <section aria-labelledby="collaboration-details">
        <h2 id="collaboration-details">${training ? copy.courseArchive : copy.reports}</h2>
        <ol class="collaboration-history">${collaborationRows(index, lang, copy)}</ol>
      </section>
      <aside class="news-series collaboration-related">
        <h2>${copy.related}</h2>
        ${related}
        ${training ? `<a href="${trainingSources[lang]}">${copy.source} <span aria-hidden="true">↗</span></a>` : ''}
      </aside>
    </div>`;
}
