# e2e

Playwright browser tests for the frontend, run against a mocked backend API (`support/mock-api.ts` with fixture data in `support/api-data.json`). The tests are smoke suites for agenda, patients, bookings and time slots, plus one regression test per ticket (`tests/<KEY>.spec.ts`). `support/evidence.ts` saves screenshots and the API calls made, as evidence.

**Key files**:
- `e2e/playwright.config.ts`: the Playwright configuration.
- `e2e/support/mock-api.ts`: intercepts `/api/*` calls and serves fixture data.
- `e2e/support/evidence.ts`: captures before and after evidence (screenshot, API calls).
- `e2e/tests/*.smoke.spec.ts`: smoke tests per feature. `e2e/tests/DEM-*.spec.ts`: ticket regression tests.

**People who know it**: Bojan Mijatović (Playwright setup, 48a741e), Ticket Intelligence Agent (DEM-32 regression test, c8ed648)

## Known issues

### DEM-32: Pazienti page had no dark blue background
- Regression test `e2e/tests/DEM-32.spec.ts` (commit c8ed648) checks for a dark blue body background on `/pazienti` and for its removal after navigating to Agenda. The full entry is in [frontend/src/app/features/patients](frontend-src-app-features-patients.md#dem-32-pazienti-page-had-no-dark-blue-background).
