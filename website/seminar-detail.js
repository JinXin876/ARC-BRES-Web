function seminarDetailTitle(lang, session) {
  const record = seminarDetails?.find(detail => detail.id === session);
  return record ? newsField(record, 'title', lang) : lang === 'ja' ? 'セミナー記録' : 'Seminar archive';
}

function seminarDetailMarkup(lang, session) {
  const ja = lang === 'ja';
  const words = newsWords[lang];
  const record = seminarDetails?.find(detail => detail.id === session);
  const index = record?.series === 'center' ? 1 : 0;
  const seriesUrl = seminarLink(index, lang);
  const title = newsEscape(seminarDetailTitle(lang, session));
  const breadcrumb = `<nav class="wrap mission-breadcrumb" aria-label="${ja ? 'パンくずリスト' : 'Breadcrumb'}">
    <a href="index.html?lang=${lang}">${words.home}</a><span aria-hidden="true">/</span>
    <a href="${seriesUrl}">${newsEscape(words.seriesLinks[index])}</a>
  </nav>`;
  if (!record) {
    const missing = ja ? '該当する開催記録が見つかりませんでした。' : 'This session could not be found.';
    const unavailable = ja ? 'セミナー詳細データがありません。' : 'Seminar detail data is unavailable.';
    return `${breadcrumb}<div class="wrap mission-reading-page program-records">
      <div class="mission-masthead program-heading"><h1>${title}</h1></div>
      ${newsFeedState === 'ready' ? `<p>${seminarDetails ? missing : unavailable}</p>` : newsFeedNotice(lang)}
    </div>`;
  }
  const localized = (item, field) => newsEscape(newsField(item, field, lang));
  const venue = localized(record, 'venue');
  const description = newsField(record, 'description', lang).split(/\r?\n/).filter(line => line.trim());
  return `${breadcrumb}
    <div class="wrap mission-reading-page program-records">
      <div class="mission-masthead program-heading"><h1>${title}</h1></div>
      <dl class="seminar-detail-meta">
        <div>
          <dt>${ja ? '日時' : 'Date and time'}</dt>
          <dd><time datetime="${record.date}">${newsDate(record.date, lang, {weekday: 'long'})}</time>${record.time ? ` · ${newsEscape(record.time)} JST` : ''}</dd>
        </div>
        ${venue ? `<div><dt>${ja ? '会場' : 'Venue'}</dt><dd>${venue}</dd></div>` : ''}
      </dl>
      ${description.length ? `<section class="program-overview" aria-labelledby="seminar-detail-overview">
        <h2 id="seminar-detail-overview">${ja ? '概要' : 'Overview'}</h2>
        ${description.map(line => `<p>${newsEscape(line)}</p>`).join('')}
      </section>` : ''}
      ${record.talks.length ? `<section aria-labelledby="seminar-detail-programme">
        <h2 id="seminar-detail-programme">${ja ? '講演プログラム' : 'Programme'}</h2>
        <ol class="program-rows seminar-detail-talks">
          ${record.talks.map(talk => `<li>
            <h3>${localized(talk, 'topic')}</h3>
            <div><p><strong>${localized(talk, 'speaker')}</strong></p>
              ${newsField(talk, 'affiliation', lang) ? `<p>${localized(talk, 'affiliation')}</p>` : ''}</div>
          </li>`).join('')}
        </ol>
      </section>` : ''}
      ${record.flyerUrl ? `<a class="textlink seminar-detail-flyer" href="${newsEscape(record.flyerUrl)}">${ja ? 'セミナー案内（PDF）' : 'Seminar flyer (PDF)'}</a>` : ''}
    </div>`;
}
