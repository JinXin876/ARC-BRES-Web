const historyCopy = {
  en: {
    title: 'History', home: 'Home', about: 'About ARC-BRES', breadcrumb: 'Breadcrumb',
    intro: 'Milestones in the center’s research, education and international collaboration since its founding as ANESC in 1995.',
    milestones: [
      ['1995', 'Founding of ANESC', 'The University of Tokyo founded the Asian Natural Environmental Science Center (ANESC) as a shared research and education facility for an initial ten-year term. Its first major project examined how East Asia could sustain biological production while conserving forests, farmland and aquatic environments.'],
      ['1998–2003', 'Research reports and evaluation', 'ANESC published a report on its early research and teaching in 1998. International collaborative research continued after the founding project ended in March 2000. The center conducted a self-evaluation in 2002, followed by a review involving researchers from Japan and abroad in 2003.'],
      ['2005–2008', 'Laboratory and field research', 'From 2005, ANESC continued as a university-wide center, developing ways to combine laboratory and field research. Its 2008 review informed plans to expand research programs, maintain overseas research sites and increase international exchange.'],
      ['2013–2014', 'Expansion of institutional collaboration', 'The center set up a division for collaboration with domestic and overseas institutions and published a book on Asian bioresources and environmental sciences in 2013. Following a review, the university approved continuation of the center in March 2014.'],
      ['2016–2018', 'Campus collaboration and researcher training', 'The center established a campus-wide collaboration division in April 2016 and launched an endowed research division on wood utilization that October. It focused on international joint research and training early-career researchers in Asia, and published a self-evaluation in 2018.'],
      ['2019–2021', 'Reorganization as ARC-BRES', 'After reviewing its structure and objectives in 2019 and 2020, the center became an affiliated facility of the Graduate School of Agricultural and Life Sciences in April 2021 and took its current English name, the Asian Research Center for Bioresource and Environmental Sciences (ARC-BRES).'],
      ['2022–2027', 'Research and community engagement', 'Under the fourth medium-term plan, ARC-BRES uses international partnerships and fieldwork to train specialists and contribute to local communities. The endowed research unit on wood utilization continued to work with the center until it closed in March 2026.'],
    ],
  },
  ja: {
    title: '沿革', home: 'ホーム', about: 'ARC-BRESについて', breadcrumb: 'パンくずリスト',
    intro: '1995年の設置から、研究・教育と国際連携を進めてきたセンターの歩み。',
    milestones: [
      ['1995年', 'センターの設置', '東京大学は、当初10年間の学内共同利用教育研究施設としてアジア生物資源環境研究センターを設置しました。設置時の研究プロジェクトでは、東アジアの森林・農地・水域の環境を保全しながら、生物生産を持続させる方法を探りました。'],
      ['1998〜2003年', '活動報告と評価', '1998年に設置初期の研究・教育活動をまとめた報告書を刊行しました。2000年3月に当初のプロジェクトが終了した後も、国際共同研究を継続しました。2002年には自己点検評価を行い、2003年には国内外の研究者による評価を受けました。'],
      ['2005〜2008年', '実験室とフィールドをつなぐ研究', '2005年度からは全学センターとして、実験室とフィールドの両方を活用する研究方法の開発に取り組みました。2008年の評価を踏まえ、研究プログラムの推進、海外研究拠点の維持、国際交流の拡大を次期計画に盛り込みました。'],
      ['2013〜2014年', '研究機関との連携の拡大', '2013年に資源環境管理連携部門を設置し、国内外の研究機関との共同研究を強化しました。同年にアジアの生物資源環境学に関する書籍を刊行しました。評価を経て、2014年3月に東京大学がセンターの継続を決定しました。'],
      ['2016〜2018年', '学内連携と若手研究者の育成', '2016年4月に領域創成協力部門を、同年10月に木材利用システム学寄付研究部門を設置しました。国際共同研究とアジアの若手研究者の育成に力を入れ、2018年に自己点検評価書を発行しました。'],
      ['2019〜2021年', '研究科附属施設への再編', '2019年から2020年にかけて組織と目標を見直し、2021年4月に大学院農学生命科学研究科の附属施設となりました。英語名称をAsian Research Center for Bioresource and Environmental Sciences（ARC-BRES）に改めました。'],
      ['2022〜2027年度', '国際連携と地域社会への貢献', '第4期中期目標・中期計画のもと、国際共同研究と現地での実践を通じて専門人材の育成や地域社会への貢献に取り組んでいます。研究科の寄付講座となった木材利用システム学は、2026年3月の終了までセンターと連携して活動しました。'],
    ],
  },
};

function historyMarkup(lang) {
  const copy = historyCopy[lang];
  const home = 'index.html?lang=' + lang;
  return `
    <nav class="wrap mission-breadcrumb" aria-label="${copy.breadcrumb}">
      <a href="${home}">${copy.home}</a><span aria-hidden="true">/</span>
      <a href="${home}#about">${copy.about}</a><span aria-hidden="true">/</span>
      <span aria-current="page">${copy.title}</span>
    </nav>
    <div class="wrap mission-reading-page history-content">
      <div class="mission-masthead history-heading"><h1>${copy.title}</h1><p>${copy.intro}</p></div>
      <ol class="history-timeline">
        ${copy.milestones.map(([date, heading, description]) => `<li>
          <p class="history-date">${date}</p>
          <div class="history-detail"><h2>${heading}</h2><p>${description}</p></div>
        </li>`).join('')}
      </ol>
    </div>`;
}
