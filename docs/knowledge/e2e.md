# e2e

Playwright browser tests that run the Angular frontend against a mocked backend API, so only the Angular dev server is needed (Playwright starts it on port 4300). `support/mock-api.ts` intercepts the API and records what the frontend sent, `support/api-data.json` holds the fixture data, `support/agenda.ts` has helpers for the Agenda mask, and `support/evidence.ts` captures screenshots and API calls for tickets. Ticket regression tests are named `tests/<KEY>.spec.ts`. See `e2e/README.md` for how to run them.

**Key files**:
- `e2e/tests/agenda.smoke.spec.ts`: smoke test of the Agenda mask
- `e2e/tests/DEM-12.spec.ts`: regression test for DEM-12 (Agenda background)
- `e2e/support/mock-api.ts`, `e2e/support/api-data.json`: mocked backend and data
- `e2e/support/agenda.ts`: Agenda page helpers
- `e2e/support/evidence.ts`: screenshots and JSON evidence into `EVIDENCE_DIR`

**People who know it**: Bojan Mijatović (test setup a70367a)

## Known issues

### DEM-12: Agenda page needed its own (blue) background
Regression test only. The full entry is in [frontend/src/app/features/agenda](frontend-src-app-features-agenda.md#dem-12-agenda-page-needed-its-own-blue-background). `e2e/tests/DEM-12.spec.ts` (commit cf1fd11) reads the first non-transparent background up the DOM from `app-agenda-search-mask`, and checks that it is blue: blue ≥ 150, red ≤ 90, blue at least 40 above green. The ticket does not set an exact shade. The test then opens Prenotazioni, Pazienti and Report from the side menu and checks that `main.content` is back to `rgb(244, 246, 248)`.
