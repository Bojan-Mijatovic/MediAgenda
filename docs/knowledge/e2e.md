# e2e

Playwright browser tests that run the Angular frontend against a mocked backend API, so only the Angular dev server is needed (Playwright starts it on port 4300). `support/mock-api.ts` intercepts the API and records what the frontend sent, `support/agenda.ts` has helpers for the Agenda mask, and `support/evidence.ts` captures screenshots and API calls for tickets. Ticket regression tests are named `tests/<KEY>.spec.ts`. See `e2e/README.md` for how to run them.

**Key files**:
- `e2e/tests/agenda.smoke.spec.ts`: smoke test of the Agenda mask
- `e2e/tests/DEM-13.spec.ts`: regression test for DEM-13 (Agenda background)
- `e2e/support/mock-api.ts`: mocked backend
- `e2e/support/agenda.ts`: Agenda page helpers
- `e2e/support/evidence.ts`: screenshots and JSON evidence into `EVIDENCE_DIR`

**People who know it**: Bojan Mijatović (test setup a70367a)

## Known issues

### DEM-13: Agenda page background must be light yellow
Regression test only. The full entry is in [frontend/src/app/features/agenda](frontend-src-app-features-agenda.md#dem-13-agenda-page-background-must-be-light-yellow). `e2e/tests/DEM-13.spec.ts` (commit 8800776) opens Prenotazioni, Pazienti and Report from the side menu and checks that the background behind `main.content` is `rgb(244, 246, 248)`, then goes back to Agenda and checks `rgb(255, 248, 225)` both behind `app-agenda-search-mask` (first non-transparent background up the DOM) and on `<body>`.
