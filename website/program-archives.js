// The symposium archive includes public lectures and workshops in its chronology.
const symposiumRecords = [
  ['2012-02-03', 'Rice cultivation and breeding where water is scarce', '水不足に対応するイネの栽培と育種'],
  ['2008-09-29', 'Developing trees for environmental conservation', '環境保全に役立つ樹木の開発'],
  ['2007-04-02', 'Managing agricultural ecosystems under stress', 'ストレス環境下の農業生態系と持続可能な農業'],
  ['2007-03-04', 'How shipping moves marine species and disrupts ecosystems', '大型船舶による海洋生物の移動と生態系への影響'],
  ['2006-07-12', 'Ocean research at the University of Tokyo', '海の恵みと災害を探る東京大学の海洋研究'],
  ['2006-02-17', 'Restoring environments and sustaining production on alkaline soils in Asia', 'アジアのアルカリ性土壌における環境再生と生物生産'],
  ['2005-05-20', 'Shared resources and environments across Asia', '資源と環境を通じたアジアとのつながり'],
  ['2004-12-18', 'Tianjin Agricultural Forum', '天津農業フォーラム', '2004-12-19', 'nanjing'],
  ['2004-06-14', 'Combating desertification and Japan’s role', '砂漠化対策の現場と日本の役割'],
  ['2004-06-04', 'A scientific discussion of Plan B', 'プランBについての科学的議論'],
  ['2002-05-22', 'International efforts to address desertification', '砂漠化に対する国際的な取り組み'],
  ['2002-04-11', 'People and the economy as part of the environment', '環境の一部として人間と経済を考える'],
  ['2002-02-22', 'International symposium on interactions between plant viruses and their hosts', '植物ウイルスと宿主の相互作用に関する国際シンポジウム'],
  ['2002-01-10', 'Using bioresources to build a circular society', '農学と工学を結ぶ生物資源利用と循環型社会'],
  ['2001-11-19', 'Feeding nine billion people in 2050', '2050年に90億人を支える食料生産'],
  ['2001-10-04', 'Japan’s technical response to the Kyoto Protocol', '京都議定書に対する日本の技術面での取り組み'],
  ['2001-01-27', 'Ectomycorrhizal symbiosis in forests and its applications', '森林を支える外生菌根共生のしくみと応用'],
  ['2000-10-27', 'Building a circular society in the twenty-first century', '21世紀の循環型社会を実現するには', '2000-10-28'],
  ['2000-05-24', 'Population, food and the environment in the twenty-first century', '21世紀の人口・食料・環境をめぐる課題'],
  ['1999-10-19', 'Biological production and the environment at Asian research sites', 'アジアの研究拠点から考える生物生産と環境の調和', '1999-10-20', 'unu'],
  ['1999-04-16', 'Conserving and using genetic resources in Asia', 'アジアの遺伝資源の保全と活用'],
  ['1998-06-10', 'Renewable resource use and zero emissions', '再生可能資源の活用とゼロエミッション', null, 'unu'],
  ['1998-01-26', 'Environmental conservation and resource use across Asia', 'アジアの環境保全と資源の活用'],
  ['1997-02-21', 'Protecting Asia’s resources and environment', 'アジアの貴重な資源と環境を考える'],
  ['1996-02-15', 'Lecture marking the foundation of the center', 'センター設立を記念する講演会'],
];

const symposiumVenues = {
  tokyo: ['The University of Tokyo', '東京大学'],
  nanjing: ['Nanjing, China', '中国・南京市'],
  unu: ['United Nations University', '国連大学'],
};

const tropicalProgramDates = { startDate: '2025-07-28', endDate: '2025-08-02' };
const tropicalSchedule = [
  ['2025-07-28', 'Opening, orientation and the first two lectures. Visit to the rainforest at Bukit Bangkirai.', '開講式とガイダンス、講義2件。ブキットバンキライ森林公園の熱帯雨林を見学。'],
  ['2025-07-29', 'Work at the Bukit Soeharto Research and Education Forest, including a nursery visit, a lecture, research plots and planting practice.', 'ブキットスハルト演習林で苗畑と試験地を見学し、講義と植栽実習に参加。'],
  ['2025-07-30', 'Study visit to a protected forest in Kutai National Park and a lecture on forest conservation.', 'クタイ国立公園の保護林を見学し、森林保全の講義に参加。'],
  ['2025-07-31', 'Visit to the Mentawir Nursery and the forest city development site.', 'メンタウィルの苗畑と新首都の緑化事業現場を見学。'],
  ['2025-08-01', 'Field visit to a former coal mine where forest rehabilitation was underway.', '旧石炭採掘地で進められている森林再生事業を見学。'],
  ['2025-08-02', 'Student presentations and closing ceremony.', '参加学生による発表と閉講式。'],
];

const tropicalLectures = [
  ['Tropical forests in Kalimantan', 'カリマンタンの熱帯林', 'Mustofa Agung Sardjono', 'Mustofa Agung Sardjono', 'Mulawarman University', 'ムラワルマン大学'],
  ['Remote sensing', 'リモートセンシング', 'Ali Suhardiman', 'Ali Suhardiman', 'Mulawarman University', 'ムラワルマン大学'],
  ['Tree responses to the environment and silviculture', '樹木の環境応答と造林', 'Mariko Norisada', '則定 真利子', 'ARC-BRES, The University of Tokyo', '東京大学 ARC-BRES'],
  ['Forest conservation', '森林保全', 'Yoko Saito', '齋藤 陽子', 'The University of Tokyo', '東京大学'],
];

const archiveCopy = {
  en: {
    home: 'Home', breadcrumb: 'Breadcrumb', news: 'News & Events', collaboration: 'International Collaboration',
    symposium: 'Symposium', symposiumIntro: 'An archive of symposia, workshops and public lectures from 1996 to 2012.',
    tropical: 'Education Program for Conservation and Rehabilitation of Tropical Forests',
    overview: 'Program overview', schedule: 'Field schedule', lectures: 'Lectures',
    tropicalOverview: [
      'ARC-BRES and Mulawarman University ran this field program in East Kalimantan, Indonesia, in 2025. Ten undergraduate and graduate students from the University of Tokyo and seven undergraduates from Mulawarman’s Faculty of Forestry took part.',
      'Students compared protected forests with places affected by new development and coal mining. Nursery visits, planting practice and discussions with local researchers gave them a chance to examine how forests can be restored. The program builds on an academic partnership between the two universities dating to 2006.',
    ],
  },
  ja: {
    home: 'ホーム', breadcrumb: 'パンくずリスト', news: 'ニュース・活動', collaboration: '国際連携',
    symposium: 'シンポジウム', symposiumIntro: '1996年から2012年までのシンポジウム、ワークショップ、公開講演会の記録。',
    tropical: '熱帯林保全・修復短期教育プログラム',
    overview: 'プログラム概要', schedule: '現地研修の日程', lectures: '講義',
    tropicalOverview: [
      '2025年、ARC-BRESはインドネシアのムラワルマン大学と共同で、東カリマンタンで現地研修を実施しました。東京大学から学部生・大学院生10名、ムラワルマン大学林学部から学部生7名が参加しました。',
      '学生は保護林と開発・採掘の影響を受けた森林を比較し、苗畑の見学や植栽実習、現地研究者との意見交換を通して森林再生について学びました。2006年に始まった両大学の学術交流を土台とする取り組みです。',
    ],
  },
};

function programArchiveMarkup(page, lang) {
  const copy = archiveCopy[lang];
  const symposium = page === 'symposium';
  const home = 'index.html?lang=' + lang;
  const parentUrl = symposium ? 'news.html?lang=' + lang + '#events-heading' : home + '#collaboration';
  const parentTitle = symposium ? copy.news : copy.collaboration;
  const title = symposium ? copy.symposium : copy.tropical;
  const subtitle = symposium ? copy.symposiumIntro : newsDates(tropicalProgramDates, lang);
  const content = symposium ? symposiumMarkup(lang) : tropicalProgramMarkup(lang, copy);
  return `
    <nav class="wrap mission-breadcrumb" aria-label="${copy.breadcrumb}">
      <a href="${home}">${copy.home}</a><span aria-hidden="true">/</span>
      <a href="${parentUrl}">${parentTitle}</a><span aria-hidden="true">/</span>
      <span aria-current="page">${title}</span>
    </nav>
    <div class="wrap mission-reading-page program-records">
      <div class="mission-masthead program-heading"><h1>${title}</h1><p>${subtitle}</p></div>
      ${content}
    </div>`;
}

function symposiumMarkup(lang) {
  const ja = lang === 'ja';
  return `<ol class="program-rows" aria-label="${archiveCopy[lang].symposium}">
    ${symposiumRecords.map(([startDate, en, jp, endDate, venue = 'tokyo']) => `<li>
      <p class="program-date">${newsDates({startDate, endDate: endDate || startDate}, lang)}</p>
      <div><h2>${ja ? jp : en}</h2><p>${symposiumVenues[venue][ja ? 1 : 0]}</p></div>
    </li>`).join('')}
  </ol>`;
}

function tropicalProgramMarkup(lang, copy) {
  const ja = lang === 'ja';
  return `
    <section class="program-overview" aria-labelledby="tropical-overview">
      <h2 id="tropical-overview">${copy.overview}</h2>
      ${copy.tropicalOverview.map(paragraph => `<p>${paragraph}</p>`).join('')}
    </section>
    <section aria-labelledby="tropical-schedule">
      <h2 id="tropical-schedule">${copy.schedule}</h2>
      <ol class="program-rows">
        ${tropicalSchedule.map(([date, en, jp]) => `<li>
          <p class="program-date"><time datetime="${date}">${newsDate(date, lang, {year: undefined})}</time></p>
          <p>${ja ? jp : en}</p>
        </li>`).join('')}
      </ol>
    </section>
    <section aria-labelledby="tropical-lectures">
      <h2 id="tropical-lectures">${copy.lectures}</h2>
      <ol class="program-rows">
        ${tropicalLectures.map(([titleEn, titleJa, nameEn, nameJa, affiliationEn, affiliationJa]) => `<li>
          <p class="program-date">${ja ? nameJa : nameEn}</p>
          <div><h3>${ja ? titleJa : titleEn}</h3><p>${ja ? affiliationJa : affiliationEn}</p></div>
        </li>`).join('')}
      </ol>
    </section>`;
}
