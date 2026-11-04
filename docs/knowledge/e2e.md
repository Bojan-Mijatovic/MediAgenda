# e2e

Playwright browser tests for the Angular frontend. The backend API is mocked (`support/mock-api.ts`, data from the Flyway seed), so only the Angular dev server is needed. The mock logs what the frontend sent (`timeSlotRequests`, `resourceRequests`, `structureSearches`), so tests can assert on the request payloads. Ticket regression tests are named `tests/<KEY>.spec.ts`. See `e2e/README.md` for how to run them.

**Key files**:
- `e2e/support/mock-api.ts`: mocks `/api/structures`, `/api/resources`, `/api/agenda/structure-timeslots` and records the requests.
- `e2e/support/agenda.ts`: helpers (`pickStructure`, `clearStructureWithKeyboard`, `resourceCodes`).
- `e2e/support/evidence.ts`: screenshots and JSON evidence.
- `e2e/tests/agenda.smoke.spec.ts`: smoke test.
- `e2e/tests/DEM-9.spec.ts`: DEM-9 regression test.

**People who know it**: Bojan Mijatović (a70367a, test setup).

## Known issues

### DEM-9: Keyboard-cleared Struttura still sent old structureId
- **Resolved**: 2026-11-04. Full entry: [frontend/src/app/features/agenda → DEM-9](frontend-src-app-features-agenda.md#dem-9-keyboard-cleared-struttura-still-sent-old-structureid).
- **Regression test**: `e2e/tests/DEM-9.spec.ts` (6783bd3) picks SVIL_MS_VISITE, clears the field with the keyboard, then picks TEST_GEN_25. It asserts that only `['TEST_GEN_25']` is sent to the time slot and resources services.
