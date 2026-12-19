# El Quijote

Static bilingual website for GitHub Pages. Keep `index.html` in the repository root; GitHub Pages serves it directly from there.

## Project layout

- `index.html` — site entry point and page styles/scripts.
- `assets/brand/` — logos and favicon files.
- `assets/faculty/` — faculty portraits and the fallback portrait.
- `data/faculty.xlsx` — bilingual faculty profiles loaded by the page.
- `docs/FACULTY_SETUP.md` — workbook format and faculty update instructions.

## Local preview

Serve the repository root with a local static web server (such as VS Code Live Server). Do not open `index.html` with a `file://` URL. The page loads SheetJS from its CDN and needs network access.

## GitHub Pages

Publish the repository root (or the root of the configured publishing branch). All page asset URLs are relative, so the site also works under a GitHub Pages project subpath.

## Spanish level assessment

The Find My Level assessment is frontend-only. Question bank and configuration are in `data/spanish-level-assessment.json`. The modal, UI screens, timer, result flow, and lead form use assets under `assets/css/spanish-assessment.css` and `assets/js/`.

Scoring is implemented in `assets/js/quizScoringService.js`. Local form submission is implemented in `assets/js/assessmentSubmissionService.js`; add any future email or API integration in `handleAssessmentSubmission()`. No personal assessment data is stored in localStorage or sessionStorage and no backend request is made.
