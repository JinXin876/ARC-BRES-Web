# ARC-BRES website · v6

Edit website records in Google Sheets, export them with Google Apps Script, and publish the resulting `website/data/site-content.json`. Changes become visible after the new JSON is deployed and the page is refreshed.

## Set up Google Sheets once

1. For a new spreadsheet, upload [ARC-BRES-Content_sample.xlsx](ARC-BRES-Content_sample.xlsx) to Drive. Open it and choose **File → Save as Google Sheets** if it opens in Excel compatibility mode. The sample contains the 12 content tabs and their column headers.
2. If you already have a working spreadsheet, keep it as your maintenance copy. Open the sample separately and use **Copy to → Existing spreadsheet** on any missing tabs. Check for **Staff**, **Staff Profiles**, **Seminar Details**, and **Seminar Talks** if upgrading from an earlier v6 setup. Restore copied tab names to match the sample. The exporter also accepts the older `Publications` name for `Book Publications`.
3. In the working spreadsheet, open **Extensions → Apps Script**. Replace the previous ARC-BRES export script with [export-site-content.gs](scripts/export-site-content.gs), save it, and reload the spreadsheet. Authorize the script if prompted.

## Find the tab for each page

| Website page or section | Google Sheet tabs | What the tabs update |
| --- | --- | --- |
| Home (`index.html`) | **News**, **Events**, **Sakura Science**, **Bioresource Seminar**, **Center Seminar**, **Partners**, **Book Publications** | The latest three announcements, activities panel, collaboration map and directory, and featured book. The first book row supplies the feature. |
| News & Events (`news.html`) | **News**, **Events**, **Sakura Science**, **Bioresource Seminar**, **Center Seminar** | **News** supplies announcements. The other four tabs supply upcoming and past activities, with year-only Sakura reports displayed on the Sakura page. |
| Sakura Science Exchange Program (`sakura-science.html`) | **Sakura Science** | Dated activity reports and year-only archive entries. |
| Bioresource & Environmental Sciences Seminar (`bioresource-seminar.html`) | **Bioresource Seminar** | Upcoming sessions and the paginated archive. Use **Seminar Details** and **Seminar Talks** for the linked detail page. |
| Center Seminar (`center-seminar.html`) | **Center Seminar** | Upcoming sessions and the paginated archive. Use **Seminar Details** and **Seminar Talks** for the linked detail page. |
| Seminar session details (`bioresource-seminar-detail.html`) | **Seminar Details**, **Seminar Talks** | Date, time, venue, overview and flyer, plus an ordered list of talks. This template supports both seminar series. |
| International Collaboration (home section) | **Partners** | Institution names and categories, country totals, and map markers for rows with coordinates. |
| Divisions and Staff / Our people (`divisions-and-staff.html`) | **Staff**, **Staff Profiles** | Staff cards and their division, title, affiliation, photo and lab link. A matching profile row enables the name link. |
| Individual staff profiles (`staff-profile.html`) | **Staff**, **Staff Profiles** | Profile header, lab affiliation, biography, career history and lab introduction. |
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

### PDFs and other files

Upload site-hosted PDFs to `website/files/` and use a relative link such as `files/seminar-23.pdf` in the corresponding spreadsheet cell. Shared files need a direct public HTTP(S) link if hosted elsewhere. The exporter records the URL. Include the file when uploading the website. A URL ending in `.pdf` displays as **View program (PDF)** in the News & Events lists.

## Export, preview and publish

1. In Google Sheets, choose **ARC-BRES → Export site-content.json → Download site-content.json**. If validation reports an error, correct the tab, row or field named in the message and export again.
2. Save the download as `website/data/site-content.json`. If the browser adds `(1)` to the filename, remove it so the name is exactly `site-content.json`.
3. Preview the affected page and switch between **EN** and **JP**. For an activity, check **Upcoming** or **Past activities**. Click any new detail links or attachments before publishing.
4. Replace `data/site-content.json` in the deployed website and upload any new files under `files/` or `assets/`. If you edited website text or the layout, deploy the affected HTML, JS or CSS files as well. Refresh the deployed page to verify the update.

### Test GitHub publishing with a personal repository

The website can stay on a local HTTP preview or the university server while GitHub hosts the JSON. The GitHub repository only needs the JSON for this test.

1. Create or choose an initialized public test repository and note its branch. Use a copy of the spreadsheet containing content ready for public viewing. Create a GitHub fine-grained personal access token scoped to that repository with **Contents: Read and write**.
2. Install the current [Apps Script](scripts/export-site-content.gs) in the test spreadsheet. In Apps Script, open **Project Settings → Script properties** and set the following values.

   | Property | Example or purpose |
   | --- | --- |
   | `ARC_BRES_GITHUB_REPO` | `your-account/arc-bres-data-test` |
   | `ARC_BRES_GITHUB_BRANCH` | `main`, or the branch you initialized |
   | `ARC_BRES_GITHUB_PATH` | `data/site-content.json`, relative to the repository root |
   | `ARC_BRES_GITHUB_TOKEN` | The token for the test repository. Keep it in Apps Script and restrict who can edit the script project. |

3. Reload Google Sheets and choose **ARC-BRES → Publish site-content.json to GitHub**. Authorize the script when prompted. The script validates the sheets before publishing. Check the reported commit in GitHub. When the spreadsheet matches the file already committed, there is no new commit.
4. Open the JSON file in GitHub and use **Raw** to obtain its public HTTPS URL. Set `SITE_CONTENT_URL` at the top of [news-store.js](website/news-store.js) to that URL, for example `https://raw.githubusercontent.com/your-account/arc-bres-data-test/main/data/site-content.json`. Start the usual HTTP preview or deploy the updated `news-store.js` on the university server. Leave `SITE_CONTENT_URL` empty to use `data/site-content.json` served beside the website as described above.
5. Edit one record in the test sheet, publish again and refresh the website. Check that the edited record appears. If an update takes a moment to arrive, check the Raw URL for the new content before refreshing again. On the university server, verify that any Content Security Policy allows requests to the configured JSON host.

Paths for PDFs and images, such as `files/seminar-23.pdf` and `assets/people/first-last.jpg`, are still relative to the website. Upload those files to the website host when adding attachments.

### Publish automatically every day

1. Replace the existing exporter in the spreadsheet’s **Extensions → Apps Script** editor with the current [export script](scripts/export-site-content.gs) and save.
2. In **Project Settings → Script properties**, add `ARC_BRES_SPREADSHEET_ID`. Use the part of the spreadsheet URL between `/d/` and `/edit`. Keep the four GitHub properties listed above. Set the project time zone to `Asia/Tokyo` if the schedule should follow Japan time.
3. In the editor, select `publishSiteContentOnSchedule` and run it once. Authorize it if prompted and confirm the execution log reports a commit or says the file already matches the spreadsheet.
4. Open **Triggers → Add Trigger**. Select `publishSiteContentOnSchedule`, deployment **Head**, event source **Time-driven**, and **Day timer**. Choose a daily time window and save. Check **Executions** after the first scheduled run. The trigger runs under the account that created it.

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
