# e2e

Playwright browser tests for the Angular frontend. The backend API is mocked (`support/mock-api.ts`, data from the Flyway seed), so only the Angular dev server is needed; Playwright starts it on port 4300. Regression tests for tickets are named after the ticket: `tests/<KEY>.spec.ts`. See `e2e/README.md` for how to run them.

**Key files**:
- `playwright.config.ts`: test configuration and dev server startup
- `support/mock-api.ts`: mocks `/api/structures`, `/api/resources`, `/api/agenda/structure-timeslots` and logs what the frontend sent
- `support/agenda.ts`: helpers for the Agenda search mask (Struttura field, Risorse list)
- `support/evidence.ts`: full-page screenshots (+ JSON) into `EVIDENCE_DIR`
- `tests/agenda.smoke.spec.ts`: smoke test of the Agenda page
- `tests/DEM-20.spec.ts`: DEM-20 regression test (black background on `/agenda`)

**People who know it**: Bojan Mijatović (Playwright setup a70367a)

## Known issues

### DEM-20: Agenda page background should be black
- See [frontend/src/app/features/agenda](frontend-src-app-features-agenda.md#dem-20-agenda-page-background-should-be-black). Regression test `tests/DEM-20.spec.ts` (commit 83789af) asserts `body` is `rgb(0, 0, 0)` on `/agenda`.
