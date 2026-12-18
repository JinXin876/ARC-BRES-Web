const staffDivisions = [
  {
    id: 'bio-environmental-assessment',
    label: ['Bio‑Environmental Assessment', '生物環境評価研究部門'],
    shortLabel: ['Environmental assessment', '環境評価'],
  },
  {
    id: 'biological-resources-development',
    label: ['Biological Resources Development', '生物資源開発研究部門'],
    shortLabel: ['Bioresource development', '生物資源開発'],
  },
  {
    id: 'campus-wide-collaboration',
    label: ['Campus-wide Collaboration Division for Creative Research', '領域創成協力部門'],
    shortLabel: ['Campus-wide collaboration', '領域創成協力'],
  },
  {
    id: 'interorganizational-collaboration',
    label: ['Interorganizational Collaboration Division of Bioresources and Environmental Management', '資源環境管理連携部門'],
    shortLabel: ['Institutional collaboration', '資源環境管理連携'],
  },
];

function staffText(person, field, lang) {
  const primary = lang === 'ja' ? 'Ja' : 'En';
  const secondary = lang === 'ja' ? 'En' : 'Ja';
  return person[field + primary] || person[field + secondary];
}

function staffPortrait(photo) {
  return `<span class="staff-portrait" aria-hidden="true">${photo
    ? `<img src="${newsEscape(photo)}" alt="" width="80" height="92" loading="lazy">` : ''}</span>`;
}

function staffAffiliation(label, url) {
  if (!label) return '';
  const unit = newsEscape(label);
  return url ? `<p><a class="staff-lab-link" href="${newsEscape(url)}">${unit}</a></p>` : `<p>${unit}</p>`;
}

function staffCard(person, lang) {
  const label = newsEscape(staffText(person, 'name', lang));
  const heading = person.sections.length ? `<a href="staff-profile.html?person=${person.id}&amp;lang=${lang}">${label}</a>` : label;
  const role = staffText(person, 'role', lang);
  return `<li class="staff-card">
    ${staffPortrait(person.photo)}
    <h3>${heading}</h3>
    ${role ? `<p class="staff-role">${newsEscape(role)}</p>` : ''}
    ${staffAffiliation(staffText(person, 'affiliation', lang), person.labUrl)}
  </li>`;
}

document.addEventListener('error', event => {
  if (event.target.matches?.('.staff-portrait img')) event.target.hidden = true;
}, true);

const peopleCopy = {
  en: {
    title: 'Divisions and Staff', home: 'Home', resources: 'Resources', director: 'Center director',
    intro: 'Explore the ARC-BRES research divisions, laboratories, and the people who work with them.',
    jump: 'Divisions',
    unit: 'Laboratory or affiliation', back: 'Back to Divisions and Staff',
    missing: 'Staff profile not found',
    empty: 'No staff entries to display.',
  },
  ja: {
    title: '部門とスタッフ', home: 'ホーム', resources: '研究・教育リソース', director: 'センター長',
    intro: 'ARC-BRESの研究部門・研究室と、研究を支える教員や共同研究者をご紹介します。',
    jump: '研究部門',
    unit: '研究室・所属', back: '部門とスタッフへ戻る',
    missing: '教員プロフィールが見つかりません',
    empty: '掲載するスタッフ情報はありません。',
  },
};

function peopleMarkup(lang) {
  const copy = peopleCopy[lang];
  const ja = lang === 'ja';
  const labelIndex = ja ? 1 : 0;
  const home = 'index.html?lang=' + lang;
  const divisions = [{id: 'director-heading', label: [copy.director, copy.director], shortLabel: [copy.director, copy.director], members: (staffRecords || []).filter(person => person.division === 'director')},
    ...staffDivisions.map(division => ({...division, members: (staffRecords || []).filter(person => person.division === division.id)})),
  ].filter(division => division.members.length);
  const groups = divisions.map(({id, label, members}) => `
    <section class="people-division" aria-labelledby="${id}">
      <h2 id="${id}">${newsEscape(label[labelIndex])}</h2>
      <ul class="staff-grid">${members.map(person => staffCard(person, lang)).join('')}</ul>
    </section>`).join('');
  return `
    <nav class="wrap news-breadcrumb" aria-label="${ja ? 'パンくずリスト' : 'Breadcrumb'}">
      <a href="${home}">${copy.home}</a><span aria-hidden="true">/</span>
      <a href="${home}#resources">${copy.resources}</a><span aria-hidden="true">/</span>
      <span aria-current="page">${copy.title}</span>
    </nav>
    <section class="wrap people-masthead">
      <div class="people-intro">
        <h1>${copy.title}</h1><p>${copy.intro}</p>
      </div>
      <img src="assets/climate.jpg" width="428" height="285" alt="${ja ? '森林で樹木を測定する研究者' : 'Researchers measuring trees during fieldwork'}">
    </section>
    ${divisions.length ? `<div class="wrap people-directory">
      <nav class="people-sections" aria-label="${copy.jump}">
        ${divisions.map(({id, shortLabel}) => `<a href="#${id}">${newsEscape(shortLabel[labelIndex])}</a>`).join('')}
      </nav>
      <div class="people-list">${groups}</div>
    </div>` : `<div class="wrap">${staffRecords ? `<p>${copy.empty}</p>` : staffFeedNotice(lang)}</div>`}`;
}

function getStaffProfile(id, lang) {
  const person = staffRecords?.find(entry => entry.id === id && entry.sections.length);
  if (!person) return null;
  const division = staffDivisions.find(group => group.id === person.division);
  const sections = person.sections.filter(section => section.language === lang);
  return {
    ...person,
    label: staffText(person, 'name', lang),
    role: staffText(person, 'role', lang),
    unit: staffText(person, 'affiliation', lang),
    divisionLabel: division?.label[lang === 'ja' ? 1 : 0],
    sections,
  };
}

function staffProfileMarkup(profile, lang) {
  const copy = peopleCopy[lang];
  const directory = 'divisions-and-staff.html?lang=' + lang;
  if (!staffRecords) return `<div class="wrap staff-profile-missing">${staffFeedNotice(lang)}</div>`;
  if (!profile) return `<section class="wrap staff-profile-missing"><h1>${copy.missing}</h1>
    <a class="textlink" href="${directory}">${copy.back}</a></section>`;
  const heading = newsEscape(profile.label);
  const isPapersPage = new URLSearchParams(location.search).get('view') === 'papers' && paperResearcherId(profile.id);
  const profileUrl = `staff-profile.html?person=${encodeURIComponent(profile.id)}&amp;lang=${lang}`;
  const sections = profile.sections.map(({type, heading, lines}) => {
    const title = type === 'lab' ? heading || profile.unit : heading;
    const body = type === 'list'
      ? `<ul class="staff-profile-career">${lines.map(line => `<li>${newsEscape(line)}</li>`).join('')}</ul>`
      : lines.map(line => `<p>${newsEscape(line)}</p>`).join('');
    if (!title && type === 'text') return `<div>${body}</div>`;
    return `<section${type === 'lab' ? ' id="staff-lab"' : ''}>${title ? `<h2>${newsEscape(title)}</h2>` : ''}${body}</section>`;
  }).join('');
  const {email, phone, fax} = profile;
  const showContact = lang === 'en' && (email || phone || fax);
  return `
    <nav class="wrap news-breadcrumb" aria-label="${lang === 'ja' ? 'パンくずリスト' : 'Breadcrumb'}">
      <a href="index.html?lang=${lang}">${copy.home}</a><span aria-hidden="true">/</span>
      <a href="${directory}">${copy.title}</a><span aria-hidden="true">/</span>
      ${isPapersPage ? `<a href="${profileUrl}">${heading}</a><span aria-hidden="true">/</span><span aria-current="page">${lang === 'ja' ? '論文一覧' : 'Papers'}</span>` : `<span aria-current="page">${heading}</span>`}
    </nav>
    <article class="wrap staff-profile">
      <div class="staff-profile-header">
        ${staffPortrait(profile.photo)}
        <div><p class="staff-profile-role">${newsEscape(profile.role)}</p><h1>${heading}</h1>
          ${profile.divisionLabel ? `<p>${newsEscape(profile.divisionLabel)}</p>` : ''}</div>
      </div>
      ${isPapersPage ? papersMarkup(profile, lang) : `<div class="staff-profile-info">
        <div class="staff-profile-story">
          ${sections}
        </div>
        <div class="staff-profile-affiliation">
          ${profile.unit ? `<section class="staff-profile-lab">
            ${staffAffiliation(profile.unit, profile.labUrl)}
          </section>` : ''}
          ${paperResearcherId(profile.id) ? `<section class="staff-profile-papers">
            <a class="staff-lab-link" href="staff-profile.html?person=${encodeURIComponent(profile.id)}&amp;lang=${lang}&amp;view=papers">${lang === 'ja' ? '発表論文' : 'Published papers'}</a>
          </section>` : ''}
          ${showContact ? `<section class="staff-profile-contact">
            <h2>Contact</h2>
            <dl>
              ${email ? `<dt>Email</dt>
              <dd><a class="staff-lab-link" href="mailto:${newsEscape(email)}">${newsEscape(email)}</a></dd>` : ''}
              ${phone ? `<dt>Phone</dt>
              <dd><a class="staff-lab-link" href="tel:${newsEscape(phone)}">${newsEscape(phone)}</a></dd>` : ''}
              ${fax ? `<dt>Fax</dt><dd>${newsEscape(fax)}</dd>` : ''}
            </dl>
          </section>` : ''}
        </div>
      </div>`}
    </article>`;
}
