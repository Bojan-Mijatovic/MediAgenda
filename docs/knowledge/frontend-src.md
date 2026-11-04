# frontend/src

Root of the Angular 18 frontend. `main.ts` boots `AppComponent` (`app/app.component.ts`), the app shell: header, side menu (`app-sidenav`) and a `main.content` area with the router outlet. `app/app.routes.ts` lazy-loads the pages (`/agenda`, the default route, plus `/prenotazioni`, `/pazienti` and `/report`). `styles.scss` holds the global design tokens (`--bg`, `--surface`, `--primary` and others) and shared classes such as `.card` and `.page-title`.

**Key files**:
- `frontend/src/styles.scss`: global CSS tokens and the `body` background (`var(--bg)`, `#f4f6f8`). Since DEM-12 it also has `--agenda-bg` and the `body.agenda-page` rule
- `frontend/src/app/app.component.ts`: app shell layout. `main.content` has no background of its own, so the `body` colour shows through on every page
- `frontend/src/app/app.routes.ts`: routes
- `frontend/src/app/core/layout/`: header and side menu

**People who know it**: Marta Ricci (frontend skeleton, app shell and global styles 3b0fff4)

## Known issues

### DEM-12: Agenda page needed its own (blue) background
Global style part only. The full entry is in [frontend/src/app/features/agenda](frontend-src-app-features-agenda.md#dem-12-agenda-page-needed-its-own-blue-background). Commit 166aa5f adds `--agenda-bg: #1565c0` and `body.agenda-page { background: var(--agenda-bg); }` to `styles.scss`. The default `body { background: var(--bg) }` is unchanged for all other pages. DEM-11 (still To Do, draft PR #5) changes the same lines with a red colour.
