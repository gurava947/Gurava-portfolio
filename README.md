# Practice.folio

A single, unified portfolio combining three supplied project sets into one catalog:

| Collection | Projects | Source |
| --- | --- | --- |
| Python | 389 | 388 supplied Python practice questions plus the Practice.folio Python playground (real Pyodide execution) |
| Responsive | 35 | Responsive design and ecommerce practice builds |
| Static | 39 | Static web development practice builds |

The catalog also carries the supplied certificates (8 normalized certificate records). All project titles, descriptions, technologies, images, and certificate facts come from the supplied portfolios.

## Folders

One repository, five npm workspaces, run with [Turborepo](https://turborepo.com).

| Folder | What it holds |
|---|---|
| `apps/web` | The site: pages, settings, 3D scene, tests, and the scripts that build and measure it |
| `apps/api` | The local API and its SQLite database |
| `packages/ui` | Components, base styles and fonts that do not know about any one page |
| `packages/catalog` | Project and certificate sources, and the build that turns them into the site's data |
| `packages/config` | Shared lint, test and editor settings |

Every command runs from the root. `npm run <command> -w @portfolio/web` runs one of a single workspace.

## Architecture

- **Frontend** — React 19 + Vite 8 + Bootstrap 5, with custom History API routing, scroll restoration, theme switching, a responsive catalog, and an isolated preview runtime.
- **Catalog data** — `packages/catalog/scripts/build-catalog.mjs` reads `packages/catalog/source/` (site copy, projects, certificates, components, assets), `packages/catalog/python-playground.json`, and each preserved solution in `packages/catalog/python-projects/<slug>/solution.py`, then generates:
  - `apps/web/public/data/catalog.json` — compact per-project summaries, filter options, and counts.
  - `apps/web/public/data/projects/<id>.json` — full detail for one project, loaded on demand.
- **Resume** — `/resume` reads the generated catalog for its searchable, paginated project archive. Cards, tree, list, and density are configurable from the resume page or the G settings panel; archive filters and page are kept in the URL so project-detail back navigation restores the same view. The 3D studio has a separate, subtle Resume surface control, while the ATS PDF stays concise and uses only curated resume highlights.
- **Previews** — React projects render one component at a time in `/preview.html?id=…`; Python questions load their preserved solution into the same playground and run real Pyodide in `/playground/index.html`.
- **Backend** — Express 5 + `node:sqlite` is retained for the local API and data checks; the website itself reads the static generated catalog and needs no remote data service or database credentials.

The catalog is designed for growth: only compact summaries are loaded for the list, detail is fetched per project, filters and pagination are computed client-side over summaries, and preview components are code-split per project. A few thousand projects fit this model without rendering or downloading everything at once.

## Run locally

Requirements: Node.js 22.5+ and npm.

```bash
npm install
npm run dev
```

`npm run dev` starts the API at `http://127.0.0.1:3001` and the website at `http://127.0.0.1:3000`. Override the ports with `FRONTEND_PORT` and `API_PORT`, in the environment or in `apps/api/.env` (copy `apps/api/.env.example`).

Other scripts:

```bash
npm run catalog:build   # regenerate apps/web/public/data from packages/catalog/source
npm run build           # catalog build + production frontend build
npm run build:vercel    # Vercel-mode production build
npm run lint            # ESLint in every workspace
npm test                # Vitest unit tests + backend API tests
npm run test:python     # Python exercise unittest suite (1042 checks)
npm run audit:security  # advisories, credential sweep, exposed-file check (also a CI step)
npm run lighthouse      # production build check against the Lighthouse budget
npm start               # build and serve the production app with Express
```

### Security

`SECURITY.md` maps the hardening work — write-route guard, rate limiting, headers, CSP, input validation, dependency and secret hygiene — to the code and the tests that pin each one, and records the trade-offs. Run `npm run audit:security` before committing; CI runs it before the test suite.

### Performance budget

`apps/web/lighthouserc.cjs` audits six routes (home, catalog, certificates, resume, a project page, a certificate page) with Lighthouse's mobile preset and fails when a Core Web Vital or byte budget is exceeded. Thresholds are calibrated from measured medians, not guesses; see the comments in that file. `npm run lighthouse` builds first, then runs the audit, so it needs a locally installed Chrome. Lighthouse CI runs through `npx` from the pinned `@lhci/cli` version rather than a project dependency, because its transitive tooling carries advisories that would otherwise show up in `npm audit` for a tool the app never ships.

The catalog route (`/projects`) used to report NO_LCP, which left it with no timing signal at all. Moving the background drift onto the compositor and serving the chrome fonts same-origin brought a Largest Contentful Paint back inside the observation window, so LCP, TBT and the performance score are asserted there again. What LCP records is the navbar brand, so that assertion guards the shell; the byte budgets on the same route are what cover the catalogue paint itself.

What keeps the pages fast:

- `apps/web/scripts/prerender.mjs` runs after `vite build` and writes a finished HTML file for each main page. `apps/web/src/boot.js` starts the scripts after the first paint, and `apps/web/src/startPage.jsx` hands the page to React.
- The main stylesheet holds only what the shared parts of the site use. Styles for one page, one hero or the settings live in their own file and are imported by the component that needs them.
- `packages/ui/styles/fonts/icons.woff2` holds only the icons in `icon-names.json`. After adding a name there, run `apps/web/scripts/make-icon-font.py`.
- The 3D scene loads after the first scroll or tap, starts lighter on phones with 4 GB of memory or less, and draws less when frames run late. It does not load with reduced motion, data saver or under 2 GB.

`.github/workflows/compare.yml` measures every pull request against the version it would replace: Lighthouse on a phone and a desktop, then `apps/web/scripts/check-layout.mjs` at 12 screen sizes (cut or overlapping text, small controls, scrolling, a visit through the site, keyboard, reduced motion, axe). Both versions run on the same kind of machine. The numbers are at the end of each job's log.

## Data sources

- `apps/web/src/data/portfolio.js` — all home page text: hero, about, featured projects, GitHub repositories and contact. Experience, education and skills come from `apps/web/src/data/resume.js`; the email address and profile links come from `packages/catalog/source/site.json`.
- `apps/web/src/data/design.json` — the design every visitor starts with. In `/settings`, choose **Copy design** and paste the result here. Anyone who has changed their own settings keeps them.
- `apps/web/src/config/experience.js` — the 30 animation switches, palettes and motion levels behind `/settings`. The CSS for each is in `apps/web/src/styles/experience.css` and `apps/web/src/styles/video-look.css` under `[data-anim~="…"]`. All of it stops for visitors whose device asks for less motion.
- `apps/web/src/three/forms.js` — the shapes the particles turn into. `stack[].form` in `apps/web/src/data/portfolio.js` picks the one for each layer.
- `packages/catalog/source/site.json` — navigation, hero copy, section copy, certificate labels.
- `packages/catalog/source/projects-responsive.json`, `packages/catalog/source/projects-static.json` — project records and metadata.
- `packages/catalog/source/projects-python.json` — portfolio metadata for the 388 supplied Python practice questions.
- `packages/catalog/python-projects/<slug>/solution.py` — preserved supplied Python code, stored verbatim; never edited by the build.
- `packages/catalog/python-projects/<slug>/README.md` — per-question details, expected outputs, and limitations.
- `packages/catalog/python-projects/tests/` — separate unittest files for the supplied Python solutions.
- `packages/catalog/python-playground.json` — Python playground definition and exercises.
- `packages/catalog/source/certificates.json` — certificate records; facts mirror the supplied certificate assets.
- `packages/catalog/source/components/` — imported React project components used by the isolated preview. The catalog build copies each one into `apps/web/src/projects/<kind>/<Name>/`, so `apps/web/src/projects/` is generated output: change the file under `packages/catalog/source/`, not the copy, or the next `npm run build` quietly reverts it.
- `packages/catalog/source/assets/` — local project imagery and certificate files. Source images are optimized to WebP thumbnails during the catalog build.

## Original materials

The uploaded source archives and the pre-merge responsive app are preserved in `../_backups/2026-10-24-premerge/`. Generated catalog JSON is build output and can be regenerated at any time.
