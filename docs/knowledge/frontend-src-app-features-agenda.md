# frontend/src/app/features/agenda

The Agenda feature of the Angular frontend, served at `/agenda` (the default route). Its search mask lets the user pick one or more structures (Struttura autocomplete) and search by structure, agenda or provider (erogatore). It then shows the resources (Risorse) and the available time slots. A component-level `AgendaSearchStore` holds the search state, and `AgendaApiService` calls `/api/resources` and `/api/agenda/structure-timeslots`.

**Key files**:
- `frontend/src/app/features/agenda/search-mask/search-mask.component.ts` (+ `.html`): the `/agenda` page. It provides `AgendaSearchStore` and, since DEM-39, toggles the `page-agenda` body class.
- `frontend/src/app/features/agenda/state/agenda-search.store.ts`: the search state (selected structures, results).
- `frontend/src/app/features/agenda/services/agenda-api.service.ts`: HTTP client for resources and structure time slots.
- `frontend/src/app/features/agenda/results/resources-list.component.ts`, `results/timeslot-table.component.ts`: the result lists.

**People who know it**: Sara Colombo (search mask, 65ea5b9; DEM-21, DEM-2, DEM-5), Marta Ricci (time slot sorting, DEM-6 e09a249), Ticket Intelligence Agent (Agenda background, DEM-39 93cdfd6)

## Known issues

### DEM-39: Agenda page had no blue background
- **Resolved**: 2026-11-06 by Bojan Mijatović (ticket closed as Done; PR https://github.com/Bojan-Mijatovic/MediAgenda/pull/21 merged into `main` as squash commit d794bc8, per the ticket comment of 2026-11-06). The fix commits were written by the Ticket Intelligence Agent.
- **Symptom**: this was a change request, not a defect. The ticket asked for a blue background on `http://localhost:4200/agenda`. The page showed the default light grey. The regression test reported `body background on /agenda is rgb(244, 246, 248), expected a blue`.
- **Root cause**: every route used the default `body { background: var(--bg) }` (`#f4f6f8`) from `frontend/src/styles.scss`. Only the Pazienti page had its own colour (`body.page-pazienti`, toggled by `PatientSearchComponent` since DEM-32). `SearchMaskComponent` had no such hook, so `/agenda` could never be blue. (**confirmed**: commit 93cdfd6 message and the AI analysis comment on the ticket, 2026-11-06)
- **Fix** (commits 5355087 and 93cdfd6, merged in d794bc8). It follows the DEM-32 pattern:
  - `frontend/src/styles.scss`: new token `--agenda-bg: #0d2c54` and the rule `body.page-agenda { background: var(--agenda-bg); }`.
  - `frontend/src/app/features/agenda/search-mask/search-mask.component.ts`: `SearchMaskComponent` now implements `OnInit`/`OnDestroy`, injects `DOCUMENT`, adds the `page-agenda` body class in `ngOnInit` and removes it in `ngOnDestroy`. That way the class does not leak to other routes, and Pazienti keeps its dark red.
  - New regression test `e2e/tests/DEM-39.spec.ts` (commit 5355087).
  - The ticket gives no shade of blue, so `#0d2c54` is a placeholder dark blue chosen by the fixer, not a value specified by the reporter (**confirmed**: commit 93cdfd6 message). It is the same hex that DEM-32 first used for Pazienti. If a different blue is requested, change only the `--agenda-bg` token.
  - Whether the request covered only `/agenda` or the whole app was not stated. The fix applies to the Agenda page only, because the ticket names that one URL (**assumed**: hypothesis in the AI analysis comment, never confirmed in the ticket).
- **How to verify**: run the Playwright test `e2e/tests/DEM-39.spec.ts`. It opens `/agenda` and checks that the body background is clearly blue (blue channel dominant). It then navigates to Pazienti and checks for its dark red, and goes back to Agenda and checks that the blue is back. It failed before the fix. After the fix all 11 browser tests passed and the frontend build passed (ticket comment, 2026-11-06). Manual check: open `/agenda`, confirm the blue background and that the white cards are still readable, then switch to Pazienti and back.
- **Prevent recurrence**: none was mentioned in the ticket. As in DEM-32 and DEM-33, the ticket gave no exact colour, and a placeholder shade was chosen. Asking the reporter for the hex value up front would avoid a follow-up ticket like DEM-33 (**assumed**: inferred from the ticket history, not stated in the ticket).
- **Related**: DEM-32 and DEM-33 (same per-page body-class pattern for Pazienti, see [frontend/src/app/features/patients](frontend-src-app-features-patients.md) and [frontend/src](frontend-src.md)). DEM-31 (`/agenda` in red, draft PR #14, recorded in [frontend/src](frontend-src.md)) targets the same page and the same `styles.scss` lines, so it conflicts with this change if it is ever merged (**assumed**: based on the earlier knowledge entry, DEM-31 was not checked for this ticket). Tests: [e2e](e2e.md).
