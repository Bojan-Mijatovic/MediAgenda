# frontend/src

The root of the Angular frontend source. It holds the app bootstrap, the `app/` tree (shell, routing, core services and feature modules) and the global stylesheet `styles.scss`. That stylesheet defines the design tokens (CSS custom properties on `:root`, such as `--bg`, `--surface` and `--text`) and the shared classes (`.card`, buttons, tables) that every page uses.

**Key files**:
- `frontend/src/styles.scss`: global design tokens and shared styles. The `body` background comes from `--bg`, and per-page overrides use body classes (for example `body.page-pazienti`).
- `frontend/src/app/app.routes.ts`: the route table (`/agenda`, `/pazienti`, ...).
- `frontend/src/app/app.component.ts`: the application shell that every route renders inside.

**People who know it**: Marta Ricci (frontend skeleton, 4f35e97), Sara Colombo (shared form styles, c70cf29; DEM-14)

## Known issues

### DEM-32: Pazienti page had no dark blue background
- Fixed in commit d9aebf4, which added the `--patients-bg` token and the `body.page-pazienti` rule to `styles.scss`. The full entry is in [frontend/src/app/features/patients](frontend-src-app-features-patients.md#dem-32-pazienti-page-had-no-dark-blue-background).
