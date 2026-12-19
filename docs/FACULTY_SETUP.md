# Faculty spreadsheet setup

The site reads the first worksheet in `data/faculty.xlsx` on each page load. Keep the workbook at that path; the page requests it from `./data/faculty.xlsx` with caching disabled so a fresh reload can use the latest upload.

## Worksheet columns

Use one header row on the first worksheet. The provided workbook already has these columns:

| Column | Required | Notes |
| --- | --- | --- |
| `ID` | Recommended | Stable unique key used to prevent duplicate cards. If omitted, Name + Department is used. |
| `Name`, `Name_ES` | `Name` required | English and Spanish names. Missing Spanish values fall back to English. |
| `Designation`, `Designation_ES` | No | Job title or academic rank in both languages. |
| `Department`, `Department_ES` | No | Department in both languages. The filter keeps a stable English value while showing the localized label. |
| `Qualification`, `Qualification_ES` | No | Educational qualification in both languages. |
| `Experience`, `Experience_ES` | No | Teaching experience in both languages. |
| `Specialization`, `Specialization_ES` | No | Teaching or research focus in both languages. |
| `Bio`, `Bio_ES` | No | Biography in both languages. |
| `Image` | No | Image filename only; image files should be in `assets/faculty/`. Shared between languages. |
| `LinkedIn`, `Email` | No | Shared public profile URL and contact address. |
| `Status`, `Status_ES` | `Status` required | Only rows active in the selected language are shown (`Active` in English, `Activo` in Spanish; case-insensitive). A blank Spanish status falls back to English. |

Use the exact bilingual headers shown in the request/workbook. The page reads the first worksheet and uses the existing site language selection; switching language immediately updates cards, search, department labels, and any open profile. Add more rows as needed; there is no 5–8 record limit. Missing or unavailable photos use `assets/faculty/faculty-placeholder.svg`.

## Run locally

Do not open the page with a `file://` URL. Start a local static web server, for example with the VS Code Live Server extension, and open the served page. The SheetJS browser library is loaded from its official CDN, so the browser also needs network access to that CDN.

## Publish updates

Update the first worksheet, save it as exactly `faculty.xlsx` inside `data/`, and upload/commit it together with any changed photos in `assets/faculty/`. Reload the hosted page; no HTML or JavaScript edits are needed for routine faculty updates.
