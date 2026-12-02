// Faithful editorial paraphrase of the official English/Japanese Mission pages.
// Source snapshot: 2 November 2026. No additional programs or targets are asserted.
const missionContent={
 en:{title:'Our Mission',description:'Environmental research, international collaboration and work in the field.',home:'Home',about:'About ARC-BRES',heading:'Using bioresources sustainably',paragraphs:[
 'ARC-BRES brings together research and different stakeholders to make the use of biological resources more sustainable. Its work combines restoring damaged environments, improving the resilience of biological production, and developing resource-use systems together.',
 'International partnerships and practical work in local settings support this research. Through these activities, the center aims to train specialists and benefit local communities.'
 ],approach:'Our approach',approachIntro:'Three complementary paths guide the center’s integrated research.',paths:[
 ['Environmental restoration','Research to help recover environments affected by degradation.','restoration.jpg','Vegetation restoration research at ARC-BRES'],
 ['Resilient biological production','Strengthening biological production in the face of environmental change.','rice-field.jpg','Water management in a research rice field'],
 ['Resource-use systems','Working with stakeholders to develop ways of using resources sustainably.','forest.jpg','Forest plantation from the ARC-BRES official website']
 ],practiceTitle:'Research through collaboration and practice',practice:'International research and local fieldwork connect scientific knowledge with the training of specialists and contributions to communities.',research:'Explore our research',collaboration:'Explore international collaboration',nameNote:'The center was formerly known as the Asian Natural Environmental Science Center (ANESC).',source:'Official Mission',sourceNote:'Adapted from the official Mission. Checked 2 November 2026.',photoCaption:'Environmental restoration research at ARC-BRES',back:'Back to homepage',sourceUrl:'https://www.anesc.u-tokyo.ac.jp/en/howto/mission/'},
 ja:{title:'設立目的',description:'環境研究を、国際連携と現地での実践につなぐ。',home:'ホーム',about:'ARC-BRESについて',heading:'生物資源を持続的に利用するために',paragraphs:[
 'アジア生物資源環境研究センターは、人間の活動に伴う環境の劣化や地球規模の環境変動に向き合い、生物資源を持続的に利用するための研究を進めています。多様な関係者と協働し、環境修復、生物生産の頑健性の向上、資源利用システムの協創を統合的に探究します。',
 '国際的な連携と現地での実践を通じて研究を進め、専門的な人材を育てるとともに、地域社会への貢献を目指します。'
 ],approach:'研究のアプローチ',approachIntro:'相互に関わり合う三つの視点から、研究を統合的に進めます。',paths:[
 ['環境修復','劣化した環境の回復に向けて研究を進めます。','restoration.jpg','ARC-BRESの植生回復研究'],
 ['生物生産の頑健性の強化','環境の変化に対応できる生物生産を探究します。','rice-field.jpg','研究用の水田における水管理'],
 ['資源利用システムの協創','多様な関係者とともに、持続的な資源利用の仕組みを考えます。','forest.jpg','ARC-BRES公式サイトの植林地の写真']
 ],practiceTitle:'国際連携と現地実践を通じて',practice:'共同研究と現地での実践を、専門人材の育成や地域社会への貢献につなげます。',research:'研究活動を見る',collaboration:'国際連携を見る',nameNote:'',source:'公式の設立目的',sourceNote:'公式の設立目的を基に紹介文を再構成しています。2026年11月2日確認。',photoCaption:'ARC-BRESの環境修復研究',back:'ホームに戻る',sourceUrl:'https://www.anesc.u-tokyo.ac.jp/howto/purpose/'}
};
function missionMarkup(lang){
 const m=missionContent[lang],home='index.html?lang='+lang;
 const symbols=[
  '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 25h22M8 25c-3-6-1-14 6-19 1 6 1 11-2 15M15 25c0-9 3-14 11-17 1 8-2 13-9 14M12 18l4 7M22 15l-5 7"/></svg>',
  '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28V13M16 21C6 22 4 16 5 10c7 0 11 4 11 11M16 15C16 7 21 3 28 4c0 7-4 11-12 11M8 28h16"/></svg>',
  '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M25 11a11 11 0 00-19 1M7 6l-1 6h6M7 21a11 11 0 0019-1M20 20h6l-1 6M12 16h8"/></svg>'
 ];
 return `<nav class="mission-breadcrumb wrap" aria-label="${lang==='ja'?'パンくずリスト':'Breadcrumb'}"><a href="${home}">${m.home}</a><span aria-hidden="true">/</span><a href="${home}#about">${m.about}</a><span aria-hidden="true">/</span><span aria-current="page">${m.title}</span></nav>
 <div class="wrap mission-reading-page"><div class="mission-masthead"><h1>${m.title}</h1><p>${m.description}</p></div>
 <div class="mission-reading-layout"><article class="mission-copy"><section class="mission-opening" aria-labelledby="mission-purpose"><h2 id="mission-purpose">${m.heading}</h2><p>${m.paragraphs[0]}</p></section>
 <section class="mission-approaches" aria-labelledby="mission-method"><h2 id="mission-method">${m.approach}</h2><div class="mission-paths">${m.paths.map((p,i)=>`<article class="mission-path">${symbols[i]}<div><h3>${p[0]}</h3><p>${p[1]}</p></div></article>`).join('')}</div></section>
 <section class="mission-outcome" aria-labelledby="mission-outcome-heading"><h2 id="mission-outcome-heading">${m.practiceTitle}</h2><p>${m.paragraphs[1]}</p></section></article>
 <aside class="mission-aside" aria-label="${lang==='ja'?'関連情報':'Related information'}"><figure><img src="assets/restoration.jpg" width="428" height="321" alt="${m.paths[0][3]}" fetchpriority="high"><figcaption>${m.photoCaption}</figcaption></figure><div class="mission-next"><a href="research.html?lang=${lang}">${m.research}<span aria-hidden="true">↗</span></a><a href="${home}#collaboration">${m.collaboration}<span aria-hidden="true">↗</span></a></div>${m.nameNote?`<p class="mission-name-note">${m.nameNote}</p>`:''}</aside></div>
 <div class="mission-provenance"><p>${m.sourceNote} <a href="${m.sourceUrl}">${m.source} ↗</a></p><a href="${home}" class="textlink">${m.back}</a></div></div>`;
}
