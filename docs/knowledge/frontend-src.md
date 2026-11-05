# frontend/src

Root of the Angular 18 frontend. `index.html` and `main.ts` bootstrap the app, `styles.scss` holds the global theme tokens (`--bg`, `--surface`, `--text`, `--primary`, ...) and shared styles (`body`, `.card`, `.chip`, ...), and `app/` contains the app shell, routing, core services, shared components and the feature pages (agenda, booking, patients, reports).

**Key files**:
- `styles.scss`: global CSS variables and shared classes; `body` background comes from `--bg` (`#f4f6f8`)
- `index.html`, `main.ts`: entry point
- `app/app.routes.ts`: routes (`/agenda`, `/prenotazioni`, `/pazienti`, `/report`)
- `app/app.component.ts`: shared shell (header, sidenav, `main.content`) around every route

**People who know it**: Marta Ricci (frontend skeleton and theme 3b0fff4, DEM-6, Report page), Sara Colombo (Agenda search mask, DEM-2, DEM-5)

## Known issues

### DEM-20: Agenda page background should be black
- See [frontend/src/app/features/agenda](frontend-src-app-features-agenda.md#dem-20-agenda-page-background-should-be-black). `styles.scss` gained `body.page-agenda { background: #000; }` (commit 333e66b); `--bg` was deliberately left unchanged because the sidenav hover and `.chip` also use it.
