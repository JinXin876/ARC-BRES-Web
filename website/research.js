// Concise editorial overview of the official bilingual research programme.
// References: https://www.anesc.u-tokyo.ac.jp/en/research-activities/research-program/
//             https://www.anesc.u-tokyo.ac.jp/research-activity/research-program/
// Consulted 10 November 2026. Topics describe the published programme framework.
const researchContent={
 en:{title:'Our Research',home:'Home',intro:'Research on living resources, their environments and sustainable use, with partners across Asia and beyond.',areas:'Research areas',topics:'Research topics',mission:'Our mission',back:'Back to homepage',sourceNote:'Overview adapted from the official research programme.',source:'Full research programme',sourceUrl:'https://www.anesc.u-tokyo.ac.jp/en/research-activities/research-program/',fields:[
  {id:'environmental-rehabilitation',title:'Environmental rehabilitation',image:'restoration.jpg',alt:'Trees planted on degraded land in a restoration study',description:'Restoring degraded land through tolerant plants, tree planting and beneficial fungi.',topics:['Wild plants in alkaline soils','Fungi-assisted recovery of mined land','Reforestation after coal extraction','Tree establishment in tropical wetlands']},
  {id:'global-environment',title:'Global environmental challenges',image:'climate.jpg',alt:'Researchers measuring trees in a forest field study',description:'Studying land use, climate adaptation and ecosystem conservation to reduce environmental pressures.',topics:['Peat conservation and forest carbon','Climate resilience in rural communities','Water-saving cultivation of rice','Conserving tropical coastal habitats','Identifying harmful marine microalgae']},
  {id:'regional-resources',title:'Regional resource utilization',image:'rice-field.jpg',alt:'Water management equipment in a research rice field',description:'Developing resource-use systems that fit local ecosystems, livelihoods and economic conditions.',topics:['Sustainable rainfed rice farming','Monitoring harmful algal blooms','Wood products, markets and policy']},
  {id:'genetic-resources',title:'Genetic resource development',image:'tree-stress.jpg',alt:'Trees grown in a greenhouse for environmental stress research',description:'Exploring useful biological diversity and stress-response mechanisms to improve crops, trees and symbiotic fungi.',topics:['Crop responses to drought','Edible mushrooms and fungal symbiosis','Stress-response genes in pearl millet','Wild grasses on alkaline soils','Tree roots under oxygen shortage','Forest trees under environmental stress']}
 ]},
 ja:{title:'研究活動',home:'ホーム',intro:'アジア各国の研究者とともに、生物資源、環境、持続的な資源利用を探究します。',areas:'研究分野',topics:'主な研究課題',mission:'設立目的',back:'ホームに戻る',sourceNote:'公式の研究プログラムを基に、研究内容を簡潔に紹介しています。',source:'公式の研究プログラム',sourceUrl:'https://www.anesc.u-tokyo.ac.jp/research-activity/research-program/',fields:[
  {id:'environmental-rehabilitation',title:'環境修復',image:'restoration.jpg',alt:'環境修復のため荒廃地に植えられた樹木',description:'耐性のある植物や共生菌を活用し、荒廃した土地の植生と生態系の回復を目指します。',topics:['野生植物によるアルカリ性土壌の緑化','菌根菌を活用した鉱山跡地の再生','石炭採掘後の土地における森林造成','熱帯湿地での樹木の定着']},
  {id:'global-environment',title:'地球環境問題への対応',navTitle:'地球環境問題',image:'climate.jpg',alt:'森林で樹木を計測する研究者',description:'土地利用、気候変動への適応、生態系の保全を通じて、環境負荷を抑える方法を研究します。',topics:['泥炭保全と森林の炭素収支','農村の気候変動への適応力','水を節約するイネの栽培','熱帯沿岸域の生態系保全','有害な微細藻類の識別']},
  {id:'regional-resources',title:'地域資源の利用',image:'rice-field.jpg',alt:'研究用の水田に設置された水管理設備',description:'地域の生態系、暮らし、経済に合った資源利用の仕組みを考えます。',topics:['天水稲作の持続性','有害藻類の分布と発生環境','木材製品の利用・市場・政策']},
  {id:'genetic-resources',title:'遺伝資源の開発',image:'tree-stress.jpg',alt:'環境ストレスの研究のため温室で育てられる樹木',description:'有用な生物資源と環境への耐性機構を調べ、作物、樹木、共生菌の利用に役立てます。',topics:['作物の乾燥への応答','食用キノコと菌根共生','トウジンビエのストレス応答遺伝子','アルカリ性土壌に強い野生草本','低酸素条件における樹木の根','樹木の環境ストレスへの応答']}
 ]}
};
let researchObserver;
function researchMarkup(lang){
 const t=researchContent[lang],home='index.html?lang='+lang;
 return `<nav class="research-breadcrumb wrap" aria-label="${lang==='ja'?'パンくずリスト':'Breadcrumb'}"><a href="${home}">${t.home}</a><span aria-hidden="true">/</span><span aria-current="page">${t.title}</span></nav>
 <div class="wrap research-reading-page"><div class="research-masthead"><h1>${t.title}</h1><p>${t.intro}</p></div>
 <div class="research-reading-layout"><aside class="research-index"><h2 id="research-index-heading">${t.areas}</h2><nav class="research-sections" aria-labelledby="research-index-heading">${t.fields.map(f=>`<a href="#${f.id}" data-research-section="${f.id}">${f.navTitle||f.title}</a>`).join('')}</nav><a class="research-mission-link" href="mission.html?lang=${lang}">${t.mission}<span aria-hidden="true">↗</span></a></aside>
 <div class="research-programmes">${t.fields.map((f,i)=>`<section class="research-area" id="${f.id}" aria-labelledby="${f.id}-title"><div class="research-area-heading"><h2 id="${f.id}-title">${f.title}</h2><p>${f.description}</p></div><div class="research-area-body"><figure class="research-area-image"><img src="assets/${f.image}" width="428" height="321" alt="${f.alt}" ${i?'loading="lazy"':'fetchpriority="high"'}></figure><div class="research-topics"><h3>${t.topics}</h3><ul>${f.topics.map(topic=>`<li>${topic}</li>`).join('')}</ul></div></div></section>`).join('')}</div></div>
 <div class="research-provenance"><a class="textlink" href="${home}">${t.back}</a></div></div>`;
}
function initResearch(){
 researchObserver?.disconnect();
 const links=[...document.querySelectorAll('[data-research-section]')];
 const sections=[...document.querySelectorAll('.research-area')];
 const select=id=>links.forEach(a=>{if(a.dataset.researchSection===id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
 const hash=location.hash.slice(1),target=sections.find(s=>s.id===hash);
 select(target?.id||sections[0].id);
 if(target)requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'instant'}));
 links.forEach(a=>a.addEventListener('click',()=>select(a.dataset.researchSection)));
 if('IntersectionObserver' in window){
  researchObserver=new IntersectionObserver(entries=>{const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top);if(visible[0])select(visible[0].target.id)},{rootMargin:'-18% 0px -50% 0px',threshold:0});
  sections.forEach(section=>researchObserver.observe(section));
 }
}
