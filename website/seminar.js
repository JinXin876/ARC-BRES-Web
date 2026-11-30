const seminarCopy = {
  'bioresource-seminar': {
    en: {
      intro: 'Researchers from different disciplines share how they approach problems in bioresources and the environment. The series invites participants to consider their own research from new perspectives.',
    },
    ja: {
      intro: '生物資源や環境をめぐる課題について、さまざまな分野の研究者がそれぞれのアプローチを紹介します。異なる視点に触れ、自らの研究をより広い文脈で考える機会です。',
    },
    topics: {
      '2026-07-23': ['Genetic diversity and crop pest and disease management', '遺伝資源の多様性と作物の病害虫管理'],
      '2026-02-18': ['Community forestry and freshwater prawn conservation', '住民参加型の森林管理と淡水エビの保全'],
      '2025-07-22': ['Agrochemicals, the environment and food safety in China', '中国における農薬利用と環境・食品安全'],
      '2025-02-19': ['Poplar wood formation, climate resilience in millet, and forest restoration', 'ポプラの木材形成、トウジンビエの環境ストレス耐性、森林再生'],
      '2024-07-25': ['Plant structures, mechanics and biomimetics', '植物の構造・力学とバイオミメティクス'],
    },
  },
  'center-seminar': {
    en: {
      intro: 'Students, research fellows and faculty exchange ideas across the center’s laboratories. Early in the academic year, students receive feedback on research plans. Toward the end of the year, students and fellows present their findings.',
    },
    ja: {
      intro: '学生、研究員、教員が研究室の枠を越えて意見を交わします。年度前半には学生の研究計画について助言を行い、年度末には学生や研究員が研究成果を発表します。',
    },
  },
};

// Older JSON and Excel snapshots have no seminarSeries field.
function classifyNewsSeminar(titleEn, titleJa) {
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

function seminarMarkup(page, lang) {
  const series = seminarCopy[page];
  const words = newsWords[lang];
  const japanese = lang === 'ja';
  const index = seminarPages.indexOf(page);
  const title = words.seriesLinks[index];
  const other = 1 - index;
  const newsLink = 'news.html?lang=' + lang;
  const today = newsToday();
  const liveRecords = latestNews().filter(record =>
    (record.seminarSeries ?? classifyNewsSeminar(record.titleEn, record.titleJa)) === page);
  const liveDates = new Set(liveRecords.map(record => record.startDate));
  const historical = seminarArchiveRecords(page, {
    en: newsWords.en.seriesLinks[index],
    ja: newsWords.ja.seriesLinks[index],
  });
  const records = [...liveRecords, ...historical.filter(record => !liveDates.has(record.startDate))];
  const upcoming = records.filter(record => newsPeriod(record, today) === 'upcoming')
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const past = records.filter(record => newsPeriod(record, today) === 'past')
    .sort((a, b) => b.startDate.localeCompare(a.startDate));
  const pageSize = 10;
  const pageCount = Math.max(1, Math.ceil(past.length / pageSize));
  const requestedPage = Number(new URLSearchParams(location.search).get('archive-page'));
  const currentPage = Number.isInteger(requestedPage) ? Math.max(1, Math.min(requestedPage, pageCount)) : 1;
  const offset = (currentPage - 1) * pageSize;
  const pagination = Array.from({length: pageCount}, (_, i) => {
    const number = i + 1;
    const label = japanese ? number + 'ページ' : 'Page ' + number;
    return `<a href="${seminarLink(index, lang)}&amp;archive-page=${number}#seminar-past" aria-label="${label}"${number === currentPage ? ' aria-current="page"' : ''}>${number}</a>`;
  }).join('');
  const eventRows = items => items.map(record => `
    <article class="seminar-event">
      <p class="seminar-event-date">${newsDates(record, lang)}</p>
      <div>
        <h3>${newsEscape(series.topics?.[record.startDate]?.[japanese ? 1 : 0] || newsField(record, 'title', lang))}</h3>
        ${newsDetailMarkup(record, lang)}
      </div>
    </article>`).join('');

  return `
    <nav class="news-breadcrumb wrap" aria-label="${japanese ? 'パンくずリスト' : 'Breadcrumb'}">
      <a href="index.html?lang=${lang}">${words.home}</a><span aria-hidden="true">/</span>
      <a href="${newsLink}">${words.title}</a><span aria-hidden="true">/</span>
      <span aria-current="page">${title}</span>
    </nav>
    <section class="seminar-intro wrap">
      <div class="seminar-intro-copy">
        <h1>${title}</h1>
        <p>${series[lang].intro}</p>
      </div>
      <img src="assets/training.jpg" alt="${japanese ? '発表を聞く参加者' : 'Participants listening to a research presentation'}" width="500" height="500">
    </section>
    <div class="seminar-layout wrap" id="seminar-schedule">
      <div>
        <section class="seminar-schedule" aria-labelledby="seminar-upcoming">
          <h2 id="seminar-upcoming">${words.upcoming}</h2>
          ${upcoming.length ? eventRows(upcoming) : `<p class="seminar-empty">${words.noUpcoming}</p>`}
        </section>
        <section class="seminar-schedule" aria-labelledby="seminar-past">
          <h2 id="seminar-past">${words.past}</h2>
          ${past.length ? eventRows(past.slice(offset, offset + pageSize)) : `<p class="seminar-empty">${words.noPast}</p>`}
          ${pageCount > 1 ? `<nav class="seminar-pagination" aria-label="${japanese ? '開催記録のページ' : 'Past activities pages'}">${pagination}</nav>` : ''}
        </section>
      </div>
      <aside class="news-series seminar-related">
        <h2>${japanese ? '関連リンク' : 'Related links'}</h2>
        <a href="${seminarLink(other, lang)}">${words.seriesLinks[other]} <span aria-hidden="true">→</span></a>
        <a href="${newsLink}">${words.title} <span aria-hidden="true">→</span></a>
      </aside>
    </div>`;
}
