// Session dates and flyer URLs are transcribed from the ARC-BRES seminar series indexes.
// https://www.anesc.u-tokyo.ac.jp/en/seminar/anesc-seminar/
// https://www.anesc.u-tokyo.ac.jp/en/seminar/center-seminar/
const bioresourceSessions = [
  ['2026-07-23', 22, '/en/wp-content/uploads/sites/3/2026/07/seminar22.pdf'],
  ['2026-02-18', 21, '/en/wp-content/uploads/sites/3/2026/02/seminar21.pdf'],
  ['2025-07-22', 20, '/en/wp-content/uploads/sites/3/2025/07/seminar20.pdf'],
  ['2025-02-19', 19, '/en/wp-content/uploads/sites/3/2025/02/seminar19a.pdf'],
  ['2024-07-25', 18, '/en/wp-content/uploads/sites/3/2024/07/Seminar18.pdf'],
  ['2024-02-22', 17, '/en/wp-content/uploads/sites/3/2024/07/seminar17.pdf'],
  ['2023-07-19', 16, '/en/wp-content/uploads/sites/3/2023/07/Seminar16.pdf'],
  ['2021-11-16', 15, '/anescwp/wp-content/uploads/2021/10/seminar15.pdf'],
  ['2021-09-29', 14, '/anescwp/wp-content/uploads/2021/10/seminar14.pdf'],
  ['2019-07-22', 13, '/anescwp/wp-content/uploads/2020/04/seminar13.pdf'],
  ['2019-05-17', 12, '/anescwp/wp-content/uploads/2020/04/seminar12.pdf'],
  ['2019-02-22', 11, '/anescwp/wp-content/uploads/2020/04/seminar11.pdf'],
  ['2018-09-03', 10, '/anescwp/wp-content/uploads/2020/04/seminar10.pdf'],
  ['2018-06-19', 9, '/anescwp/wp-content/uploads/2020/04/seminar9.pdf'],
  ['2017-10-19', 8, '/anescwp/wp-content/uploads/2020/04/seminar8.pdf'],
  ['2017-07-21', 7, '/anescwp/wp-content/uploads/2020/04/seminar7.pdf'],
  ['2017-02-17', 6, '/anescwp/wp-content/uploads/2020/04/seminar6.pdf'],
  ['2016-07-25', 5, '/anescwp/wp-content/uploads/2020/04/seminar5.pdf'],
  ['2016-02-19', 4, '/anescwp/wp-content/uploads/2020/04/seminar4.pdf'],
  ['2015-11-18', 3, '/anescwp/wp-content/uploads/2020/04/seminar3.pdf'],
  ['2015-08-24', 2, '/anescwp/wp-content/uploads/2020/04/seminar2.pdf'],
  ['2015-02-20', 1, '/anescwp/wp-content/uploads/2020/04/seminar1.pdf'],
];

const centerSessions = [
  ['2026-07-23', 2026, 1],
  ['2026-02-18', 2025, 2],
  ['2025-07-22', 2025, 1],
  ['2025-02-19', 2024, 2],
  ['2024-07-25', 2024, 1],
  ['2023-07-19', 2023, 1],
  ['2023-02-24', 2022, 2],
  ['2022-02-25', 2021, 2],
  ['2021-07-02', 2021, 1],
  ['2021-02-25', 2020, 2],
  ['2020-07-10', 2020, 1],
  ['2019-07-22', 2019, 1],
  ['2019-02-22', 2018, 2],
  ['2018-06-19', 2018, 1],
  ['2018-02-16', 2017, 2],
  ['2017-07-21', 2017, 1],
  ['2017-02-17', 2016, 2],
  ['2016-07-25', 2016, 1],
  ['2016-02-19', 2015, 2],
  ['2015-06-05', 2015, 1],
  ['2015-02-20', 2014, 2],
  ['2014-07-15', 2014, 1],
  ['2014-02-05', 2013, 2],
  ['2013-06-12', 2013, 1],
  ['2013-02-01', 2012, 2],
  ['2012-07-23', 2012, 1, '/anescwp/wp-content/uploads/2020/04/center-seminar-2012-01.pdf'],
  ['2012-02-03', 2011, 0, '/anescwp/wp-content/uploads/2020/04/center-seminar-2011.pdf'],
];

function seminarArchiveRecords(page, titles) {
  const isCenter = page === 'center-seminar';
  const sessions = isCenter ? centerSessions : bioresourceSessions;
  return sessions.map(([startDate, number, ...details]) => {
    const session = isCenter ? details[0] : null;
    const asset = isCenter ? details[1] : details[0];
    return {
      startDate,
      endDate: startDate,
      titleEn: isCenter
        ? `${titles.en} · Academic year ${number}${session ? ', session ' + session : ''}`
        : `${titles.en} #${number}`,
      titleJa: isCenter
        ? `${number}年度${session ? '第' + session + '回' : ''}${titles.ja}`
        : `第${number}回${titles.ja}`,
      url: asset ? 'https://www.anesc.u-tokyo.ac.jp' + asset : '',
      format: 'pdf',
    };
  });
}
