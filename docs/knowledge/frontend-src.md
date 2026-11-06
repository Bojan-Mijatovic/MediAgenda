# frontend/src

The root of the Angular frontend source. It holds the app bootstrap, the `app/` tree (shell, routing, core services and feature modules) and the global stylesheet `styles.scss`. That stylesheet defines the design tokens (CSS custom properties on `:root`, such as `--bg`, `--surface` and `--text`) and the shared classes (`.card`, buttons, tables) that every page uses.

**Key files**:
- `frontend/src/styles.scss`: global design tokens and shared styles. The `body` background comes from `--bg`, and per-page overrides use body classes (for example `body.page-pazienti`).
- `frontend/src/app/app.routes.ts`: the route table (`/agenda`, `/pazienti`, ...).
- `frontend/src/app/app.component.ts`: the application shell that every route renders inside.

**People who know it**: Marta Ricci (frontend skeleton, 4f35e97), Sara Colombo (shared form styles, c70cf29; DEM-14), Ticket Intelligence Agent (`--patients-bg` token, DEM-32 d9aebf4 and DEM-33 65d2f2a; `--bookings-bg` token, DEM-40 f86041e)

## Known issues

### DEM-40: Prenotazioni page had no dark red background
- Fixed in commit f86041e (PR #24, merged as f898df2), which added the `--bookings-bg: #5a0f14` token and the `body.page-prenotazioni` rule to `styles.scss`. `BookingListComponent` toggles the body class. The full entry is in [frontend/src/app/features/booking](frontend-src-app-features-booking.md#dem-40-prenotazioni-page-had-no-dark-red-background).

### DEM-33: Pazienti background had to change from dark blue to dark red
- **Resolved**: 2026-11-06 by Bojan Mijatović (ticket closed as Done; PR https://github.com/Bojan-Mijatovic/MediAgenda/pull/17 merged into `main` as squash commit bc4c699, per the ticket comment of 2026-11-06). The fix commits were written by the Ticket Intelligence Agent.
- **Symptom**: this was a change request (Task), not a defect. The ticket asked for a dark red background on `http://localhost:4200/pazienti`. The page still showed the dark blue that DEM-32 had added. The regression test reported `body background on /pazienti is rgb(13, 44, 84), expected a dark red`.
- **Root cause**: the `--patients-bg` token in `frontend/src/styles.scss` was `#0d2c54` (dark blue), the placeholder shade chosen for DEM-32, and `body.page-pazienti` uses that token. (**confirmed**: commit 65d2f2a message and the AI reproduction comment on the ticket, 2026-11-06)
- **Fix** (commit 65d2f2a, merged in bc4c699):
  - `frontend/src/styles.scss`: `--patients-bg` changed from `#0d2c54` to `#5a0f14`, a dark red kept clearly different from the `--danger: #b42318` error colour. The comment above `body.page-pazienti` now mentions DEM-32/DEM-33.
  - No component change was needed. `PatientSearchComponent` still toggles the `page-pazienti` body class, as since DEM-32.
  - `e2e/tests/DEM-32.spec.ts` asserted dark blue, so it was updated to expect dark red. A new test `e2e/tests/DEM-33.spec.ts` was added (commit 733d3a7).
  - The ticket gives no exact shade, so `#5a0f14` is again a chosen value, not one specified by the reporter (**confirmed**: ticket description and the test comment in 733d3a7). If a different red is requested, change only the `--patients-bg` token.
- **How to verify**: run the Playwright test `e2e/tests/DEM-33.spec.ts`. It opens `/pazienti`, checks that the body background is clearly dark red (red channel dominant, all channels dark), then navigates to Agenda and checks that the dark red is gone. It failed before the fix. After the fix all 10 browser tests passed and the frontend build passed (ticket comment, 2026-11-06). Manual check: open `/pazienti`, confirm the dark red background and that the white cards are still readable, then go to Agenda and confirm the grey background is back.
- **Prevent recurrence**: none was mentioned in the ticket. The colour of this page has now changed twice on the same day (DEM-32, then DEM-33) without an exact shade in either ticket. Asking the reporter for the hex value up front would avoid another round (**assumed**: inferred from the ticket history, not stated in the ticket).
- **Related**: DEM-32 (introduced the `--patients-bg` token and the dark blue that this ticket replaces). DEM-31 (`/agenda` in red, draft PR #14) edits lines next to the same `styles.scss` lines, so expect a merge conflict (ticket analysis comments, 2026-11-06). See also [frontend/src/app/features/patients](frontend-src-app-features-patients.md) and [e2e](e2e.md).

### DEM-32: Pazienti page had no dark blue background
- Fixed in commit d9aebf4, which added the `--patients-bg` token and the `body.page-pazienti` rule to `styles.scss`. The full entry is in [frontend/src/app/features/patients](frontend-src-app-features-patients.md#dem-32-pazienti-page-had-no-dark-blue-background). The dark blue was replaced by dark red in DEM-33 (above).
