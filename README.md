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
