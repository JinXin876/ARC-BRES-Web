const locationCopy = {
  en: {
    title: 'Location & access', home: 'Home', about: 'About ARC-BRES', breadcrumb: 'Breadcrumb',
    address: 'Address', access: 'Getting here', labsHeading: campus => `Laboratories at ${campus}`,
    office: 'Center office', contact: 'Office contact', contactName: 'Naoko Yamamoto', email: 'Email', phone: 'Phone', fax: 'Fax',
    campuses: [
      {
        name: 'Yayoi Campus', address: '1-1-1 Yayoi, Bunkyo-ku, Tokyo 113-8657, Japan',
        stations: ['Todaimae Station (Tokyo Metro Namboku Line), about 1 minute on foot.', 'Nezu Station (Tokyo Metro Chiyoda Line), about 8 minutes on foot.'],
      },
      {
        name: 'Tanashi Campus', address: '1-1-1 Midoricho, Nishitokyo-shi, Tokyo 188-0002, Japan',
        stations: ['Tanashi Station North Exit (Seibu Shinjuku Line), about 15 minutes on foot.', 'Hibarigaoka Station South Exit (Seibu Ikebukuro Line), about 20 minutes on foot.'],
      },
    ],
  },
  ja: {
    title: 'センター所在地・アクセス', home: 'ホーム', about: 'ARC-BRESについて', breadcrumb: 'パンくずリスト',
    address: '所在地', access: '交通案内', labsHeading: campus => `${campus}の研究室`,
    office: 'センター事務室', contact: '担当', contactName: '山本 尚子', email: 'メール', phone: '電話', fax: 'FAX',
    campuses: [
      {
        name: '弥生キャンパス', address: '〒113-8657 東京都文京区弥生1丁目1番1号',
        stations: ['東京メトロ南北線「東大前」駅から徒歩約1分。', '東京メトロ千代田線「根津」駅から徒歩約8分。'],
      },
      {
        name: '田無キャンパス', address: '〒188-0002 東京都西東京市緑町1丁目1番1号',
        stations: ['西武新宿線「田無」駅北口から徒歩約15分。', '西武池袋線「ひばりヶ丘」駅南口から徒歩約20分。'],
      },
    ],
  },
};

const locationCampuses = ['yayoi', 'tanashi'];

function locationMarkup(lang) {
  const copy = locationCopy[lang];
  const home = 'index.html?lang=' + lang;
  const email = 'asia.a@gs.mail.u-tokyo.ac.jp';
  const phone = lang === 'ja' ? '03-5841-1943' : '+81-3-5841-1943';
  const fax = lang === 'ja' ? '03-5841-5495' : '+81-3-5841-5495';
  return `
    <nav class="wrap location-breadcrumb" aria-label="${copy.breadcrumb}">
      <a href="${home}">${copy.home}</a><span aria-hidden="true">/</span>
      <a href="${home}#about">${copy.about}</a><span aria-hidden="true">/</span>
      <span aria-current="page">${copy.title}</span>
    </nav>
    <div class="wrap location-content">
      <h1 class="location-page-title">${copy.title}</h1>
      <section class="location-office" aria-labelledby="location-office-title">
        <div><h2 id="location-office-title">${copy.office}</h2><address>${copy.campuses[0].address}</address></div>
        <dl>
          <div><dt>${copy.contact}</dt><dd>${copy.contactName}</dd></div>
          <div><dt>${copy.email}</dt><dd><a href="mailto:${email}">${email}</a></dd></div>
          <div><dt>${copy.phone}</dt><dd><a href="tel:+81358411943">${phone}</a></dd></div>
          <div><dt>${copy.fax}</dt><dd>${fax}</dd></div>
        </dl>
      </section>
      ${locationCampuses.map((id, index) => {
        const campus = copy.campuses[index];
        return `<section class="location-campus" id="${id}" aria-labelledby="${id}-title">
          <h2 id="${id}-title">${campus.name}</h2>
          <div class="location-campus-grid">
            <div class="location-travel">
              <h3>${copy.address}</h3>
              <address>${campus.address}</address>
              <h3>${copy.access}</h3>
              <ul>${campus.stations.map(station => `<li>${station}</li>`).join('')}</ul>
            </div>
            <div class="location-labs">
              <h3>${copy.labsHeading(campus.name)}</h3>
              ${staffRecords ? `<ul>${locationLabCards(id, lang)}</ul>` : staffFeedNotice(lang)}
            </div>
          </div>
        </section>`;
      }).join('')}
    </div>`;
}

function locationLabCards(campus, lang) {
  const cards = staffRecords.filter(person => person.campus === campus).map(person => {
    const name = staffText(person, 'name', lang);
    const label = staffText(person, 'affiliation', lang);
    const title = `<span class="location-lab-name">${newsEscape(label)}</span>`;
    const details = `<span>${title}<span class="location-lab-person">${newsEscape(name)}</span></span>`;
    if (!person.sections.some(section => section.type === 'lab' && section.language === lang)) {
      return `<li><div class="location-lab-card">${details}</div></li>`;
    }
    return `<li><a class="location-lab-card" href="staff-profile.html?person=${person.id}&amp;lang=${lang}#staff-lab">
      ${details}
    </a></li>`;
  });
  if (campus === 'yayoi') {
    const label = lang === 'ja' ? '樹木生理学・熱帯造林学研究室' : 'Laboratory of Tree Physiology and Tropical Silviculture';
    cards.push(`<li><div class="location-lab-card"><span class="location-lab-name">${label}</span></div></li>`);
  }
  return cards.join('');
}
