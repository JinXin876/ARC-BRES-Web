# ARC-BRES website · v2

Maintain website content and papers in Google Sheets. Apps Script publishes `site-content.json` and `papers.json` to GitHub, and the website reads them when pages load.

## Set up Google Sheets once

1. For a new spreadsheet, upload [ARC-BRES-Content_sample.xlsx](ARC-BRES-Content_sample.xlsx) to Drive. Open it and choose **File → Save as Google Sheets** if it opens in Excel compatibility mode. The sample contains the 12 content tabs and their column headers.
2. If already have a working spreadsheet, keep it as maintenance copy. Open the sample separately and use **Copy to → Existing spreadsheet** on any missing tabs.
3. In the working spreadsheet, open **Extensions → Apps Script**. Add the ARC-BRES export script with [export-site-content.gs](scripts/export-site-content.gs), save it, and reload the spreadsheet. Authorize the script if prompted.

## Find the tab for each page

| Website page or section | Google Sheet tabs | What the tabs update |
| --- | --- | --- |
| Home (`index.html`) | **News**, **Events**, **Sakura Science**, **Bioresource Seminar**, **Center Seminar**, **Partners**, **Book Publications** | The latest three announcements, collaboration map and directory, and featured book. The first book row supplies the feature. |
| News (`news.html`) | **News** | Announcements. |
| Events (`events.html`) | **Events**, **Sakura Science**, **Bioresource Seminar**, **Center Seminar** | Upcoming and past activities. Year-only Sakura reports appear on the Sakura page. |
| Sakura Science Exchange Program (`sakura-science.html`) | **Sakura Science** | Dated activity reports and year-only archive entries. |
| Bioresource & Environmental Sciences Seminar (`bioresource-seminar.html`) | **Bioresource Seminar** | Upcoming sessions and the paginated archive. Use **Seminar Details** and **Seminar Talks** for the linked detail page. |
| Center Seminar (`center-seminar.html`) | **Center Seminar** | Upcoming sessions and the paginated archive. Use **Seminar Details** and **Seminar Talks** for the linked detail page. |
| Seminar session details (`bioresource-seminar-detail.html`) | **Seminar Details**, **Seminar Talks** | Date, time, venue, overview and flyer, plus an ordered list of talks. This template supports both seminar series. |
| International Collaboration (home section) | **Partners** | Institution names and categories, country totals, and map markers for rows with coordinates. |
| Divisions and Staff / Our people (`divisions-and-staff.html`) | **Staff**, **Staff Profiles** | Staff cards and their division, title, affiliation, photo and lab link. A matching profile row enables the name link. |
| Individual staff profiles (`staff-profile.html`) | **Staff**, **Staff Profiles** | Profile header, lab affiliation, biography, career history and lab introduction. |
| Staff papers (`staff-profile.html?person=…&view=papers`) | SciCast **test**, **published_papers** | Researchmap paper records, published separately as `papers.json`. |
| Location & access (`location.html`) | **Staff** and **Staff Profiles** | The associated lab cards use **Staff**. A `lab` section in **Staff Profiles** enables a link to the lab introduction in that language. The center office and directions are maintained in [location.js](website/location.js). |
| Shared instruments (`shared-instruments.html`) | **Shared Instruments** | Searchable equipment, campus, room, model and contact. |
| Books & publications (`publications.html`) | **Book Publications** | Book cards, covers, descriptions, publication information and attachments. |

### Page text maintained in website files

| Page or section | Edit here |
| --- | --- |
| Homepage introduction, header navigation, resource card descriptions and footer | [app.js](website/app.js) |
| Our mission (`mission.html`) | [mission.js](website/mission.js) |
| History / 沿革 (`history.html`) | [history.js](website/history.js) |
| Our Research (`research.html`) | [research.js](website/research.js) |
| Training Courses (`training-courses.html`) | [collaboration.js](website/collaboration.js) |
| Symposium archive (`symposium.html`) and the Tropical Forest Education Program report (`tropical-forest-program.html`) | [program-archives.js](website/program-archives.js) |
| Introductions on the two seminar series pages and the short archive titles for Bioresource sessions 18–22 | [seminar.js](website/seminar.js) |

The tropical forest report has its own page. Its announcement or activity summary can be edited in **News** or **Events**.

## Fill in the content tabs

Keep the header row and its column names as shown in the sample. Add one record per row. Fields ending in `En` and `Ja` hold the English and Japanese versions. Fill in both where available. Names and titles are used in links, so use a complete plain-text name or title. Enter links as plain URLs or site-relative paths in the URL column.

### News, activities and series listings

**News**, **Events**, **Sakura Science**, **Bioresource Seminar**, and **Center Seminar** use the same seven columns.

| Column | What to enter |
| --- | --- |
| `startDate` | For **News**, enter the publication date. For the other tabs, enter the first day of the activity. Use `YYYY-MM-DD`. |
| `endDate` | Enter the last day for a multi-day activity. Leave blank for a single day. |
| `titleEn`, `titleJa` | Enter a title in at least one language. |
| `summaryEn`, `summaryJa` | Optional announcement or activity summary. |
| `url` | Optional public HTTP(S) link, site PDF such as `files/seminar-23.pdf`, or seminar detail link such as `bioresource-seminar-detail.html?session=bioresource-23`. |

For a year-only **Sakura Science** archive entry, enter a four-digit year in `startDate` and leave `endDate` blank. Dated Sakura and seminar rows already appear in **Events** on the website, so enter each activity in its own series tab once. Add a separate **News** row when publishing an announcement about that activity.

Events stay under **Upcoming** through the end date in Japan time. To check older records, choose **Past activities**. The two seminar series display 10 past sessions per archive page.

### Seminar details and talks

1. In **Seminar Details**, enter one row per detail page. Give `id` a stable value such as `bioresource-23`. Set `series` to `bioresource` or `center`. Display `date` as `YYYY-MM-DD` and enter `time` in Japan time, such as `14:00–14:50`. Use `titleEn` and `titleJa` for the page title, `venueEn` and `venueJa` for the location, and `descriptionEn` and `descriptionJa` for an optional overview. Use `flyerUrl` for a PDF. The optional `legacyUrl` connects an existing old link to this detail page.
2. In **Seminar Talks**, use one row per talk in programme order. Set `seminarId` to the matching **Seminar Details** ID. Fill in `speakerEn` and `speakerJa`, optional `affiliationEn` and `affiliationJa`, and `topicEn` and `topicJa`. Each talk needs a speaker and topic in at least one language.
3. In the appropriate series tab, enter `bioresource-seminar-detail.html?session=bioresource-23` in the event row’s `url` cell, substituting its actual ID. Use the same link in a **News** announcement if needed. Keep the listing date synchronized with the detail date. The workbook has examples for sessions 18–22.
4. After exporting, open the series archive and select **View details**. Check the speakers, venue and PDF in the detail page. When removing a detail page, remove the associated talk rows and update any event or news URLs pointing to its ID.

### Partner institutions

In **Partners**, enter one row per institution. Fill in a unique `id`, English `country` and `name`, and optional Japanese `countryJa` and `nameJa`. Use the same English country spelling across rows so the chart groups them together. Use `category` and `categoryJa` for the institution type.

To place a marker, enter both `x` and `y` using the 503 × 578 map, measured from the top-left corner. Leave both blank to list the institution in the directory and country totals. The optional `color` accepts a six-digit hex code such as `#2B7280`.

### Shared instruments

In **Shared Instruments**, add one row per instrument or installation. Use `nameEn` and `nameJa` for the instrument name, `model` for the manufacturer and model, `campus` for `Yayoi` or `Tanashi`, `room` for its location, and `contact` for the person responsible. At least one instrument name and a campus are required. Check the new entry by searching for its name or model and selecting its campus.

### Books and publications

In **Book Publications**, use one row per book.

- `titleEn` or `titleJa` is required. Use `subtitleEn/Ja`, `summaryEn/Ja`, `editorEn/Ja`, `publisherEn/Ja` and `languageEn/Ja` for the corresponding bilingual columns. Enter a four-digit `year` and an `isbn` when available.
- Use `image` for a public cover-image URL or a relative path such as `assets/book-cover.jpg`. Use `url` for the publication page, `contentsUrl` for the table of contents and `contributorsUrl` for contributor information.
- In `partsEn` and `partsJa`, put each table-of-contents entry on its own line inside the cell. The first data row supplies the homepage’s book feature.

### Staff cards, profiles and photos

1. In **Staff**, enter one row per person. Keep the `id` stable, using lowercase letters, numbers and hyphens, for example `first-last`. Choose a `division` from the dropdown. Fill in `nameEn/Ja`, `roleEn/Ja` and `affiliationEn/Ja` in the actual English and Japanese columns. `labUrl` is an optional public lab website. Optional `email`, `phone` and `fax` appear on English profiles.
2. Set `campus` to `yayoi` or `tanashi` to show the lab on **Location & access**, and enter the lab name in the affiliation fields. Leave the campus blank for other affiliations.
3. Put photos in `website/assets/people/`. In `photo`, enter the exact filename, such as `first-last.jpg`. The exporter produces the matching site URL. Existing `assets/` paths and public image URLs also work. A blank cell displays the standard portrait placeholder. Include new photo files when deploying the website.
4. In **Staff Profiles**, enter one row per section and language. Set `staffId` to the person’s ID and `language` to `en` or `ja`. Use `type` set to `text` for paragraphs, `list` for career entries, or `lab` for a lab introduction. Put each paragraph or list item on its own line in the `text` cell. `heading` is optional. A blank lab heading shows the lab name. Use at most one `lab` row per person and language.
5. Rows display in worksheet order. To remove a staff member, remove their rows from **Staff** and **Staff Profiles**. To show a directory card only, keep their **Staff** row with no profile rows.

### Research papers

Paper records are maintained in the separate ARC-BRES-SciCast spreadsheet. Install the original SciCast `Code.gs` and `appsscript.json` in that spreadsheet, then add [researchmap-papers-json-export.gs](scripts/researchmap-papers-json-export.gs) as an additional script file. Run `installPapersExportMenu` once, authorize it, and reload the spreadsheet. This adds a **Papers** menu alongside **Social media**.

In the SciCast **test** tab, enter one researcher per row. Fill in `氏名` and either `rm_id` or `rm_link`. The ID is the profile URL segment, for example `akamoshita` for `https://researchmap.jp/akamoshita`. If both are filled, they must identify the same profile. The remaining department, laboratory, title and reading columns are optional for the importer. Choose **Social media → Update researchmap** and check that it completes before publishing. The results are in **published_papers**. An incomplete import should be investigated and retried before publishing so the website receives the intended records.

In the paper spreadsheet's Apps Script project, open **Project Settings → Script properties** and set the following values. These properties belong to this project, independently of the main content spreadsheet's Apps Script project.

| Property | Value or purpose |
| --- | --- |
| `ARC_BRES_GITHUB_REPO` | `JinXin876/ARC-BRES-Web` |
| `ARC_BRES_GITHUB_BRANCH` | `ARC-BRES-Web_v2`, the branch used by GitHub Pages |
| `ARC_BRES_PAPERS_GITHUB_PATH` | `website/data/papers.json` |
| `ARC_BRES_GITHUB_TOKEN` | A fine-grained token with Contents read and write permission for the repository. Store the full value in script properties. |

After a successful import, choose **Papers → Publish papers.json to GitHub**. The exporter reads `published_papers` and creates or updates the configured file. It does not create a commit when the content is unchanged. The menu also offers **Download papers.json** for a local copy. The export includes all columns in `published_papers`, so check that the sheet contains only information appropriate for the public repository before publishing.

The GitHub Pages site reads `website/data/papers.json` through the relative URL in [papers.js](website/papers.js). Wait for the Pages deployment to complete, then refresh a staff profile, open **Published papers**, and check the list in EN and JP. Locally, replace `website/data/papers.json` with the downloaded copy to preview updated records. The website displays records marked `disclosed`, orders them by publication date, and shows 20 per page. A valid DOI supplies the title link. Title formatting such as italics is rendered by the website.

The current mapping in `paperResearchers` in [papers.js](website/papers.js) connects six website staff IDs to researchmap IDs. When adding another researcher, add their stable **Staff** ID and researchmap ID to this mapping and deploy the updated JavaScript. A person also needs an enabled staff profile to reach their papers from the profile. Adding an ID to the SciCast sheet alone does not create a website link.

### PDFs and other files

Upload site-hosted PDFs to `website/files/` and use a relative link such as `files/seminar-23.pdf` in the corresponding spreadsheet cell. Shared files need a direct public HTTP(S) link if hosted elsewhere. The exporter records the URL. Include the file when uploading the website. A URL ending in `.pdf` displays as **View program (PDF)** in the News & Events lists.

## Publish content through GitHub

Google Apps Script reads and validates the content in Google Sheets, generates `site-content.json`, and publishes it to a specified path in a GitHub repository. When a visitor opens or refreshes a page, the website requests the JSON from GitHub and displays the available content.

1. Install the [Apps Script](https://github.com/JinXin876/ARC-BRES-Web/blob/ARC-BRES-Web_v2/scripts/export-site-content.gs) in the spreadsheet. In **Project Settings → Script properties**, configure the destination and token.

   | Property | Value or purpose |
   | --- | --- |
   | `ARC_BRES_GITHUB_REPO` | Repository owner and name, for example `JinXin876/ARC-BRES-Web` |
   | `ARC_BRES_GITHUB_BRANCH` | Destination branch, for example `main` |
   | `ARC_BRES_GITHUB_PATH` | File path within the repository, for example `data/site-content.json` |
   | `ARC_BRES_GITHUB_TOKEN` | A fine-grained token with **Contents: Read and write** access to the repository. Store it in script properties. |

2. Edit the content in Google Sheets. Choose **ARC-BRES → Publish site-content.json to GitHub** and authorize the script if prompted. If validation reports an error, correct the indicated tab, row or field and publish again. If the generated content matches the GitHub file, no new commit is made.

3. In [news-store.js](https://github.com/JinXin876/ARC-BRES-Web/blob/ARC-BRES-Web_v2/website/news-store.js), set `SITE_CONTENT_URL` to the public GitHub **Raw** URL for the JSON file. Deploy that configuration with the website. The repository and branch must match the publishing destination above.

4. Open or refresh the affected website page and check the updates in **EN** and **JP**. For activities, check **Upcoming** or **Past activities**, and open new detail links and attachments. GitHub's raw file may take a short time to reflect a new commit.

Changes to HTML, JavaScript, CSS and site-hosted photos or PDFs must be deployed to the website host, such as the GitHub Pages publishing branch. The JSON contains the paths or URLs of those files.

### Preview on Windows

Double-click [OPEN-WEBSITE.cmd](OPEN-WEBSITE.cmd) from the v6 folder. It uses the Windows Python launcher to start a local HTTP server and opens the homepage in your browser. Keep the terminal open during preview. Press **Ctrl+C** or close the terminal when finished.

To start the preview manually from the v6 folder, run:

```powershell
py -3 -m http.server 8000 --bind 127.0.0.1 --directory website
```

If PowerShell is already inside `website/`, run:

```powershell
py -3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local homepage](http://127.0.0.1:8000/). Use an HTTP preview so the browser can read the JSON feed. The `website/` folder contains the deployable site. The workbook and Apps Script are maintained alongside it.