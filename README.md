# ARC-BRES website · v6

Maintain website content in one Google spreadsheet. Google Apps Script exports one JSON file. The website reads that file from `website/data/site-content.json`.

## Set up the spreadsheet once

https://docs.google.com/spreadsheets/d/1iXWCvIpe5SZc3eQIkua6d6KSPohpnIvfwX5dUWR37lo/edit?usp=sharing This is the Google sheet with GAS to generate json file.

1. Upload [ARC-BRES-Content.xlsx](ARC-BRES-Content.xlsx) to Drive and open it as a Google spreadsheet. Use **File → Save as Google Sheets** if it opens in Excel compatibility mode.
2. In the spreadsheet, choose **Extensions → Apps Script**. Paste the contents of [export-site-content.gs](scripts/export-site-content.gs) into the bound project and save.
3. Refresh the spreadsheet to see **ARC-BRES → Export site-content.json**. Authorize the script if prompted.

## Maintain and export content

1. Edit the relevant tabs. Enter one item per row and keep the tab names and headers.
2. Choose **ARC-BRES → Export site-content.json → Download site-content.json**. The menu reports sheet names and row numbers if validation fails.
3. Replace the file at **`website/data/site-content.json`**. If the browser adds `(1)` to the download filename, rename the file to `site-content.json`.
4. Refresh the browser if the local preview is already open. If it is closed, double-click [OPEN-WEBSITE.cmd](OPEN-WEBSITE.cmd). For a hosted site, replace the same JSON file in its deployed `data/` directory and refresh the page.

| Tab | Where records appear |
| --- | --- |
| News | The News section of News & events and the three latest announcements on the homepage |
| Events | The Upcoming or Past activities list under Events |
| Sakura Science | The Sakura Science page. Dated rows also appear under Events. Year-only reports remain on the Sakura page |
| Bioresource Seminar | The Bioresource & Environmental Sciences Seminar page and Events |
| Center Seminar | The Center Seminar page and Events |
| Partners | The International Collaboration country chart, institution details, and map for rows with coordinates |
| Shared Instruments | The searchable instrument directory |
| Publications | The Books & publications page. The first row also appears on the homepage card |

The workbook includes existing site records and ten announcements from the previous website. In the **News** tab, use `startDate` for the publication date. In activity and seminar tabs, use `startDate` for the event date. Add each new seminar or Sakura item to its dedicated tab, since the website includes dated entries from those tabs under Events automatically. Use the News tab when you also have a separate announcement or report to publish.

**News & events** opens with **Upcoming** selected. To verify a completed event, select **Past activities** in the **Events** section. An event remains under **Upcoming** through its end date in Japan time. If there are past events and no upcoming events, the homepage also links directly to **Past activities**.

### Examples for dated tabs

| startDate | endDate | titleEn | titleJa | summaryEn | summaryJa | url |
| --- | --- | --- | --- | --- | --- | --- |
| 2027-02-18 | | Student research presentations | 学生研究発表会 | | | |
| 2027-07-22 | 2027-07-24 | Research workshop | 研究ワークショップ | | | |
| 2019 | | Research exchange and field visits | 共同研究とフィールド見学 | | | |

Dates use `YYYY-MM-DD`. A Sakura archival report may use a four-digit year in `startDate` with a blank `endDate`. Leave `endDate` blank for a single-day item. Enter a title in at least one language. Links and summaries are optional. For a PDF, use a public HTTPS address or an existing site path such as `files/seminar.pdf`.

For a PDF hosted with the site, copy the file into `website/files/` and enter its relative path in the row's `url` column, such as `files/seminar.pdf`. When hosting the website, include the PDF in the deployed `files/` folder. The JSON stores the link. A URL ending in `.pdf` displays as **View program (PDF)** in News and Events. Re-export the JSON after adding or changing a link.

For **Partners**, enter a unique `id`, an institution name, and a country. Reuse the same English country spelling across rows. Leave `x` and `y` blank to show the institution in the chart and details only. Map coordinates use the existing 503 × 578 image. For **Shared Instruments**, use `Yayoi` or `Tanashi` in `campus`. For **Publications**, use a public URL or an `assets/` path for the cover, and put each table-of-contents item on its own line in the corresponding `parts` cell.

## Preview locally

### One-click preview on Windows

1. Make sure Python 3 is installed and available through the Windows `py` launcher.
2. From the v6 folder, double-click [OPEN-WEBSITE.cmd](OPEN-WEBSITE.cmd). It starts an HTTP server on an available local port and opens the homepage in your default browser. The terminal shows the exact URL.
3. Keep the terminal open while previewing. After replacing `website/data/site-content.json`, refresh the browser. Press **Ctrl+C** in the terminal or close its window to stop the preview.

### Manual preview in PowerShell

If PowerShell is in the **v6 folder** that contains `website/`, run:

```powershell
py -3 -m http.server 8000 --bind 127.0.0.1 --directory website
```

If PowerShell is already **inside `website/`**, run:

```powershell
py -3 -m http.server 8000 --bind 127.0.0.1
```

Then open [the homepage](http://127.0.0.1:8000/). If the homepage returns 404, check the working directory and use the matching command above. Opening `index.html` by double-clicking may block the browser from reading the JSON, so use the HTTP preview.

The `website/` folder contains the files for hosting. The workbook and Apps Script are for content maintenance.
