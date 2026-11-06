# frontend/src/app/features/patients

The Angular feature behind the **Pazienti** pages. `PatientSearchComponent` (route `/pazienti`) searches patients by surname or fiscal code and pages through the results, five per page. `PatientFormComponent` is the create and edit form for a patient record ("Anagrafica paziente"). `PatientApiService` wraps the backend `/api/patients` endpoints: search, get, create and update.

**Key files**:
- `frontend/src/app/features/patients/patient-search.component.ts`: the `/pazienti` page (search form, results table, pager). Since DEM-32 it also toggles the `page-pazienti` body class.
- `frontend/src/app/features/patients/patient-form.component.ts`: the new and edit patient form (`/pazienti/nuovo`, `/pazienti/:id`).
- `frontend/src/app/features/patients/patient-api.service.ts`: the HTTP client for `/api/patients` and the `Patient` and `PageResponse` models.

**People who know it**: Sara Colombo (commits e166a0f, c70cf29, 74acd34, ba0cb9e; DEM-3, DEM-14, DEM-18), Ticket Intelligence Agent (DEM-32 fix d9aebf4, PR #15)

## Known issues

### DEM-33: Pazienti background had to change from dark blue to dark red
- Change request on `/pazienti`: the `--patients-bg` token in `frontend/src/styles.scss` went from dark blue `#0d2c54` (DEM-32) to dark red `#5a0f14` (commit 65d2f2a, PR #17, merged as bc4c699 on 2026-11-06). No change to this component was needed. The full entry is in [frontend/src](frontend-src.md#dem-33-pazienti-background-had-to-change-from-dark-blue-to-dark-red).

### DEM-32: Pazienti page had no dark blue background
- **Resolved**: 2026-11-06 by Bojan Mijatović (ticket closed as Done). The fix commits were written by the Ticket Intelligence Agent in PR https://github.com/Bojan-Mijatovic/MediAgenda/pull/15, which may not be merged into `main` yet.
- **Symptom**: this was a change request (Task), not a defect. The ticket asked for a dark blue background on `/pazienti`. The page showed the same light grey body background as every other route. The regression test reported `body background on /pazienti is rgb(244, 246, 248), expected a dark blue`.
- **Root cause**: every route used the single global body background `--bg: #f4f6f8` in `frontend/src/styles.scss`, and `PatientSearchComponent` set no page-specific background. (**confirmed**: commit d9aebf4 message and the AI analysis comments on the ticket, 2026-11-06)
- **Fix** (commit d9aebf4):
  - `frontend/src/styles.scss`: new token `--patients-bg: #0d2c54` and the rule `body.page-pazienti { background: var(--patients-bg); }`. The global `--bg` is not overridden, because the sidenav hover uses it.
  - `patient-search.component.ts`: injects `DOCUMENT`, adds the `page-pazienti` class to `<body>` in `ngOnInit` and removes it in `ngOnDestroy`, so other routes keep the default background.
  - `#0d2c54` is a **placeholder** shade, because the ticket gives no exact colour. If the product owner picks a different blue, change only the `--patients-bg` token. **Update**: DEM-33 did exactly that and replaced the dark blue with dark red `#5a0f14`; see [frontend/src](frontend-src.md#dem-33-pazienti-background-had-to-change-from-dark-blue-to-dark-red).
- **How to verify**: run the Playwright test `e2e/tests/DEM-32.spec.ts` (commit c8ed648). It opens `/pazienti`, checks that the body background is clearly dark blue, then navigates to Agenda and checks that the dark blue is gone. It failed before the fix. After the fix the whole browser suite passed 9 of 9 and the frontend build passed (ticket comment, 2026-11-06). Manual check: open `/pazienti` and confirm the dark blue background, then go to Agenda and confirm the grey background is back.
- **Prevent recurrence**: none was mentioned in the ticket. Any future page-colour change should use the same per-page body class and token pattern rather than changing `--bg`. (**assumed**: inferred from the fix design, not stated as a rule in the ticket)
- **Related**: DEM-31 (`/agenda` in red, same body-class pattern, fix 40b9a06c in draft PR #14, not merged as of 2026-11-06). It edits the same lines of `styles.scss`, so expect a merge conflict when both PRs land. DEM-20 (`/agenda` in black, PR #10 never merged). See also [frontend/src](frontend-src.md) and [e2e](e2e.md).
