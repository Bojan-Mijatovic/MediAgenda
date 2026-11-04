# e2e

Playwright browser tests that run the frontend against a mocked backend API. `support/mock-api.ts` intercepts the API and records requests (for example `timeSlotRequests` and `resourceRequests`), and `support/api-data.json` holds the fixture data. `support/agenda.ts` has helpers for the Agenda mask (`pickStructure`, `clearStructureWithKeyboard`, `resourceCodes`), and `support/evidence.ts` captures screenshots and API calls for tickets. See `e2e/README.md` for how to run them.

**Key files**:
- `e2e/tests/agenda.smoke.spec.ts`: smoke test of the Agenda mask
- `e2e/tests/DEM-10.spec.ts`: regression test for DEM-10
- `e2e/support/mock-api.ts`, `e2e/support/api-data.json`: mocked backend and data
- `e2e/support/agenda.ts`: Agenda page helpers

**People who know it**: Bojan Mijatović (test setup a70367a)

## Known issues

### DEM-10: Clearing Struttura by keyboard keeps the old structureId
Regression test only. The full entry is in [frontend/src/app/features/agenda](frontend-src-app-features-agenda.md#dem-10-clearing-struttura-by-keyboard-keeps-the-old-structureid). `e2e/tests/DEM-10.spec.ts` (commit 1bd7e2d) checks that, after a keyboard clear and a new pick, the last time slot request contains only the new structure.
