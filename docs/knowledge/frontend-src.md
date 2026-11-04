# frontend/src

Root of the Angular 18 frontend. `main.ts` boots `AppComponent` (`app/app.component.ts`), the app shell: header, side menu (`app-sidenav`) and a `main.content` area with the router outlet. `app/app.routes.ts` lazy-loads the pages (`/agenda`, the default route, plus `/prenotazioni`, `/pazienti` and `/report`). `styles.scss` holds the global design tokens (`--bg`, `--surface`, `--primary` and others) and shared classes such as `.card`.

**Key files**:
- `frontend/src/styles.scss`: global CSS tokens and the `body` background (`var(--bg)`, `#f4f6f8`). Since DEM-13 it also has `--agenda-bg` and the `body.agenda-page` rule
- `frontend/src/app/app.component.ts`: app shell layout. `main.content` has no background of its own, so the `body` colour shows through on every page
- `frontend/src/app/app.routes.ts`: routes
- `frontend/src/app/core/layout/`: header and side menu (the sidenav link hover also uses `--bg`)

**People who know it**: Marta Ricci (frontend skeleton, app shell and global styles 3b0fff4)

## Known issues

### DEM-13: Agenda page background must be light yellow
Global style part only. The full entry is in [frontend/src/app/features/agenda](frontend-src-app-features-agenda.md#dem-13-agenda-page-background-must-be-light-yellow). Commit 2aad851 adds `--agenda-bg: #fff8e1` and `body.agenda-page { background: var(--agenda-bg); }` to `styles.scss`. `--bg` is unchanged for all other pages and the sidenav hover. DEM-11 (red, PR #5) and DEM-12 (blue, PR #6) change the same lines with other colours.
