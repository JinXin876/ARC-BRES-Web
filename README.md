# ARC-BRES website · v5

This bilingual English and Japanese website is a prototype for faculty review and testing. It includes the center’s mission and research, news and seminars, an interactive partner map, the Sakura Science Exchange Program, training courses, a searchable directory of shared instruments, and publications.

News, seminars, and Sakura activity reports can be maintained either in a local Excel workbook or in Google Sheets with Google Apps Script. Both methods produce the same website data file, `news.json`. The existing seminar and JST report archives are included with the site. Research descriptions, partner institutions, instruments, and publications are maintained in the website files.

## Preview the website

After downloading the project, open `website/index.html` in a browser. Use **EN / JP** in the header to switch languages. The local preview shows the news included with this version, including a Sakura activity report labeled “Test report.”

To preview a newly exported `news.json`, save it as `website/data/news.json`. With Python 3 installed, open PowerShell in the v5 folder and run the following command.

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory website
```

Keep the terminal open and visit [the local News & events page](http://127.0.0.1:8000/news.html?lang=en). After each file replacement, press Ctrl+F5 in the browser. Press Ctrl+C in the terminal to stop the preview server. Opening the HTML file directly uses the included snapshot in `website/news-data.js`.

## Add news and activities

In either the local Excel workbook or the shared Google spreadsheet, use the **News** tab and enter one item per row. Keep the column names as shown below. Enter a start date in `YYYY-MM-DD` format and a title in at least one language. For a single-day event, leave the end date blank. Summaries and links are optional.

| startDate | endDate | titleEn | titleJa | summaryEn | summaryJa | url |
| --- | --- | --- | --- | --- | --- | --- |
| 2027-02-18 | | Center Seminar – Student presentations | センターセミナー：学生発表 | Students present their research. | 学生が研究成果を発表します。 | |
| 2027-07-22 | | Bioresource & Environmental Sciences Seminar – Forest restoration | ARC-BRES生物資源環境学セミナー：森林再生 | A talk on forest restoration. | 森林再生に関する講演です。 | |
| 2027-04-10 | | New research report published | 新しい研究報告を公開しました | | | |
| 2027-10-05 | | Sakura Science Exchange Program – Activity report | さくらサイエンスプログラム：活動報告 | Participants share their research. | 参加者が研究内容を紹介しました。 | |

These rows are examples. All entries in the generated dataset appear under **News & events**. To also display an entry on a seminar or Sakura page, start its English or Japanese title with the program name shown above. Add the announcement, program, or report link in `url` if available.

The homepage displays the three most recent entries by date. **News & events** groups entries into **Upcoming** and **Past activities** using Japan time. To see a spreadsheet edit in the preview, generate the data again and refresh the page.

## Update with local Excel

On Windows, the update launcher requires Python 3.10 or later.

1. Double-click **EDIT-MASTERLIST.cmd** to open [`content/News.xlsx`](content/News.xlsx). Edit the **News** tab and save the workbook. An Excel copy downloaded from Google Sheets can also be saved at this path.
2. Double-click **UPDATE-WEBSITE.cmd**. The launcher validates the workbook, writes `website/data/news.json` and the local preview snapshot `website/news-data.js`, and opens the homepage after a successful update.
3. Check **News & events** and the relevant seminar or Sakura page. If a browser tab was already open, press Ctrl+F5 to refresh it.

## Update with Google Sheets and Apps Script

Edit the **News** tab in Google Sheets. Choose **ARC-BRES → Export news.json → Download news.json**, save the output as `website/data/news.json`, and check the changes using the HTTP preview above.

### Configure Google Apps Script

1. Open the shared Google spreadsheet and select **Extensions → Apps Script**. Paste the complete contents of [`scripts/arc-bres-news.gs`](scripts/arc-bres-news.gs) into the existing script file and save.
2. Return to the spreadsheet and refresh it. Choose **ARC-BRES → Export news.json → Download news.json** to test the manual export. Check that the file contains a `news` array and the entries you expect.
3. To test the JSON endpoint, select and run `setupNewsFeed()` once in the Apps Script editor. Complete the authorization prompts. The function saves the current spreadsheet ID in the project’s script properties.
4. Choose **Deploy → Test deployments → Web app** and open the test URL. Confirm that it returns JSON with `schemaVersion: 2` and a `news` array. The `/dev` URL runs the latest saved code and is available to script editors.

[Google’s Web App testing guide](https://developers.google.com/apps-script/guides/web#test_a_web_app_deployment) explains how to open the test URL.
