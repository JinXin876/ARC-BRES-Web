const newsWords = {
  en: {title:'News & events',intro:'Upcoming activities and past events at ARC-BRES.',home:'Home',upcoming:'Upcoming',past:'Past activities',pastTag:'Past activity',nextTag:'Upcoming',ongoing:'In progress',noUpcoming:'No upcoming activities are listed yet.',noPast:'No past activities are listed yet.',details:'View details',pdf:'View program (PDF)',series:'Seminar series',seriesLinks:['Bioresource & Environmental Sciences Seminar','Center Seminar'],back:'Back to homepage'},
  ja: {title:'ニュース・活動',intro:'これからの活動と、これまでの開催記録をご覧いただけます。',home:'ホーム',upcoming:'開催予定',past:'過去の活動',pastTag:'開催済み',nextTag:'開催予定',ongoing:'開催中',noUpcoming:'現在、開催予定の活動は掲載されていません。',noPast:'過去の活動は掲載されていません。',details:'詳細を見る',pdf:'プログラム（PDF）',series:'セミナーシリーズ',seriesLinks:['生物資源環境学セミナー','センターセミナー'],back:'ホームに戻る'}
};
const seminarPages = ['bioresource-seminar', 'center-seminar'];
function seminarLink(index, lang) {
  return seminarPages[index] + '.html?lang=' + lang;
}
const newsState = {period:new URLSearchParams(location.search).get('period') === 'past' ? 'past' : 'upcoming'};
function newsToday(){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-')}
function newsPeriod(record,today=newsToday()){return record.endDate>=today?'upcoming':'past'}
function newsEscape(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function newsField(record,name,lang){return record[name+(lang==='ja'?'Ja':'En')]||record[name+(lang==='ja'?'En':'Ja')]||''}
function seminarDetailLink(id, lang) {
  return 'bioresource-seminar-detail.html?session=' + encodeURIComponent(id) + '&lang=' + lang;
}
function newsRecordUrl(record, lang) {
  const direct = /^bioresource-seminar-detail\.html\?session=([a-z0-9]+(?:-[a-z0-9]+)*)(?:&lang=(?:en|ja))?$/.exec(record.url);
  if (direct) return seminarDetailLink(direct[1], lang);
  const detail = record.url && seminarDetails?.find(item => item.legacyUrl === record.url);
  if (detail) return seminarDetailLink(detail.id, lang);
  const legacy = /^https?:\/\/(?:www\.)?anesc\.u-tokyo\.ac\.jp\/(?:en\/)?seminar\/anesc-seminar\/seminar(18|19|20|21|22)\/?(?:[?#].*)?$/i.exec(record.url);
  if (legacy) return seminarDetailLink(legacy[1], lang);
  const archive = /^https?:\/\/www\.anesc\.u-tokyo\.ac\.jp\/(?:human-resource-development\/other-activities\/education-program-for-conservation-and-rehabilitation-of-tropical-forests|en\/international-collaboration-research-capacity-strengthening\/implementation-of-the-education-program-for-conservation-and-rehabilitation-of-tropical-forests)\/?(?:[?#].*)?$/i;
  return archive.test(record.url) ? 'tropical-forest-program.html?lang=' + lang : record.url;
}
function newsTitleMarkup(record,lang){const title=newsEscape(newsField(record,'title',lang));const url=newsRecordUrl(record,lang);return url?`<a href="${newsEscape(url)}">${title}</a>`:title}
function newsDetailMarkup(record,lang){const t=newsWords[lang];const url=newsRecordUrl(record,lang);return url?`<div class="archive-event-foot"><a href="${newsEscape(url)}">${record.format==='pdf'?t.pdf:t.details}</a></div>`:''}
function newsDate(value,lang,opts={}){return new Intl.DateTimeFormat(lang==='ja'?'ja-JP':'en-GB',{year:'numeric',month:'short',day:'numeric',timeZone:'Asia/Tokyo',...opts}).format(new Date(value+'T12:00:00+09:00'))}
function newsDates(record,lang){return `<time datetime="${record.startDate}">${newsDate(record.startDate,lang)}</time>${record.startDate!==record.endDate?` – <time datetime="${record.endDate}">${newsDate(record.endDate,lang)}</time>`:''}`}
// Stable sorting leaves equal-date items in worksheet order.
function latestNews(){return [...newsRecords].sort((a,b)=>b.startDate.localeCompare(a.startDate))}
function newsStatus(record,lang){const t=newsWords[lang];return newsPeriod(record)==='past'?t.pastTag:record.startDate<=newsToday()?t.ongoing:t.nextTag}
function newsHomeList(lang, limit = 3){
  const records=latestNews().slice(0,limit);
  return records.length?records.map(r=>`<article class="news-item"><div class="news-date">${newsDates(r,lang)}</div><h3>${newsTitleMarkup(r,lang)}</h3>${newsField(r,'summary',lang)?`<p>${newsEscape(newsField(r,'summary',lang))}</p>`:''}${r.format==='pdf'?newsDetailMarkup(r,lang):''}</article>`).join(''):`<p>${lang==='ja'?'お知らせはまだありません。':'No announcements are listed yet.'}</p>`;
}
function newsHomeEvent(lang){
  const upcoming=eventRecords.filter(r=>newsPeriod(r)==='upcoming').sort((a,b)=>a.startDate.localeCompare(b.startDate));
  const record=upcoming[0];
  if(!record){
    const hasPast = eventRecords.some(r=>newsPeriod(r)==='past');
    return `<p>${newsWords[lang].noUpcoming}</p>${hasPast
      ? `<a class="program-link" href="news.html?lang=${lang}&amp;period=past#events-heading"><span>${newsWords[lang].past}</span></a>` : ''}`;
  }
  return `<div class="event-record"><span class="event-state">${newsStatus(record,lang)}</span><div class="news-date">${newsDates(record,lang)}</div><h4>${newsTitleMarkup(record,lang)}</h4>${record.format==='pdf'?newsDetailMarkup(record,lang):''}</div>`;
}
function newsMarkup(lang){
  const t=newsWords[lang],home='index.html?lang='+lang;
  return `<nav class="news-breadcrumb wrap" aria-label="${lang==='ja'?'パンくずリスト':'Breadcrumb'}"><a href="${home}">${t.home}</a><span aria-hidden="true">/</span><span aria-current="page">${t.title}</span></nav><div class="wrap news-page-content"><div class="news-masthead"><h1>${t.title}</h1><p>${t.intro}</p></div><div class="news-page-layout"><div class="news-archive-main"><section class="news-announcements" aria-labelledby="news-heading"><h2 id="news-heading">${lang==='ja'?'ニュース':'News'}</h2>${newsHomeList(lang, Infinity)}</section><section aria-labelledby="events-heading"><h2 id="events-heading">${lang==='ja'?'活動':'Events'}</h2><div class="news-periods" role="group" aria-label="${lang==='ja'?'開催時期':'Event period'}">${['upcoming','past'].map(k=>`<button type="button" data-period="${k}" aria-pressed="${newsState.period===k}">${t[k]}<span>${eventRecords.filter(r=>newsPeriod(r)===k).length}</span></button>`).join('')}</div><div id="news-results"></div></section></div><aside class="news-page-aside"><div class="news-series"><h2>${t.series}</h2>${t.seriesLinks.map((x,i)=>`<a href="${seminarLink(i,lang)}">${x}</a>`).join('')}<a href="symposium.html?lang=${lang}">${lang==='ja'?'シンポジウム':'Symposium'}</a></div></aside></div><div class="news-return"><a class="textlink" href="${home}">${t.back}</a></div></div>`;
}
function initNews(lang){
  const t=newsWords[lang],root=document.getElementById('main'),results=document.getElementById('news-results');
  function update(){
    root.querySelectorAll('[data-period]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.period===newsState.period)));
    const records=eventRecords.filter(r=>newsPeriod(r)===newsState.period).sort((a,b)=>newsState.period==='upcoming'?a.startDate.localeCompare(b.startDate):b.startDate.localeCompare(a.startDate));
    if(!records.length){results.innerHTML=`<div class="news-empty"><svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="7" width="22" height="21" rx="3"/><path d="M10 4v6M22 4v6M5 14h22M11 20h10"/></svg><h2>${newsState.period==='upcoming'?t.noUpcoming:t.noPast}</h2></div>`;return}
    results.innerHTML=records.map(r=>{
      const start=r.startDate,month=newsDate(start,lang,{month:'short',day:undefined,year:undefined});
      return `<article class="archive-event" data-id="${newsEscape(r.id)}"><div class="event-calendar" aria-hidden="true"><strong>${start.slice(8)}</strong><span>${lang==='ja'?start.slice(0,4)+'年'+month:month+' '+start.slice(0,4)}</span></div><div class="archive-event-copy"><div class="archive-event-meta"><span class="event-period-tag">${newsStatus(r,lang)}</span></div><h2>${newsTitleMarkup(r,lang)}</h2><div class="archive-event-date">${newsDates(r,lang)}</div>${newsField(r,'summary',lang)?`<p>${newsEscape(newsField(r,'summary',lang))}</p>`:''}${newsDetailMarkup(r,lang)}</div></article>`;
    }).join('');
  }
  root.querySelectorAll('[data-period]').forEach(b=>b.addEventListener('click',()=>{newsState.period=b.dataset.period;update()}));
  update();
}
