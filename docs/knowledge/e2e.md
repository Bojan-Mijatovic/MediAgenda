# e2e

Playwright browser tests for the frontend, run against a mocked backend API (`support/mock-api.ts` with fixture data in `support/api-data.json`). The tests are smoke suites for agenda, patients, bookings and time slots, plus one regression test per ticket (`tests/<KEY>.spec.ts`). `support/evidence.ts` saves screenshots and the API calls made, as evidence.

**Key files**:
- `e2e/playwright.config.ts`: the Playwright configuration.
- `e2e/support/mock-api.ts`: intercepts `/api/*` calls and serves fixture data.
- `e2e/support/evidence.ts`: captures before and after evidence (screenshot, API calls).
- `e2e/tests/*.smoke.spec.ts`: smoke tests per feature. `e2e/tests/DEM-*.spec.ts`: ticket regression tests.

**People who know it**: Bojan Mijatović (Playwright setup, 48a741e), Ticket Intelligence Agent (DEM-32 regression test, c8ed648; DEM-33 regression test, 733d3a7; DEM-40 regression test, b24e99e)

## Known issues

### DEM-40: Prenotazioni page had no dark red background
- New regression test `e2e/tests/DEM-40.spec.ts` (commit b24e99e) checks for a dark red body background on `/prenotazioni`, checks that Agenda keeps its blue (DEM-39) after navigating there through the side menu, then checks the dark red again on returning. On the first run after the fix `DEM-32.spec.ts` timed out once (past 30 s, described in commit f86041e as a slow first run); the second run passed all 12 tests. The full entry is in [frontend/src/app/features/booking](frontend-src-app-features-booking.md#dem-40-prenotazioni-page-had-no-dark-red-background).

### DEM-33: Pazienti background had to change from dark blue to dark red
- New regression test `e2e/tests/DEM-33.spec.ts` (commit 733d3a7) checks for a dark red body background on `/pazienti` and for its removal after navigating to Agenda. `e2e/tests/DEM-32.spec.ts` was updated in commit 65d2f2a to expect dark red instead of dark blue, because DEM-33 replaced DEM-32's colour. The full entry is in [frontend/src](frontend-src.md#dem-33-pazienti-background-had-to-change-from-dark-blue-to-dark-red).

### DEM-32: Pazienti page had no dark blue background
- Regression test `e2e/tests/DEM-32.spec.ts` (commit c8ed648) originally checked for a dark blue body background (since DEM-33 it expects dark red) on `/pazienti` and for its removal after navigating to Agenda. The full entry is in [frontend/src/app/features/patients](frontend-src-app-features-patients.md#dem-32-pazienti-page-had-no-dark-blue-background).
