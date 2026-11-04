# frontend/src/app/features/agenda

The Agenda search mask of the Angular frontend, lazy-loaded on the `/agenda` route (the default route, see `frontend/src/app/app.routes.ts`). The operator picks one or more structures in the "Struttura" field (`app-structure-autocomplete`). `AgendaSearchStore` keeps the list of selected structure ids and loads the resources list and the time slot table for them in one `forkJoin`. The footer PULISCI button resets the store and empties the field (DEM-5). Since DEM-12, the mask also gives the page its own blue background while it is shown.

**Key files**:
- `frontend/src/app/features/agenda/search-mask/search-mask.component.ts` / `.html`: the mask (`SearchMaskComponent`). It wires the autocomplete and the footer PULISCI to the store, and adds or removes the `agenda-page` class on `<body>` (DEM-12)
- `frontend/src/app/features/agenda/state/agenda-search.store.ts`: search state (`selectedStructureIds`, `resources`, `timeSlots`, `loading`), with `selectStructure()`, `load()` and `reset()`
- `frontend/src/app/features/agenda/services/agenda-api.service.ts`: HTTP calls for resources and structure time slots (`POST /api/agenda/structure-timeslots`)
- `frontend/src/app/features/agenda/results/resources-list.component.ts`: resources table
- `frontend/src/app/features/agenda/results/timeslot-table.component.ts`: time slot table, sorted by weekday and start time (DEM-6)

**People who know it**: Sara Colombo (original mask 67fbfa6, DEM-2 860227d, DEM-5 4272be6), Marta Ricci (DEM-6 499dec1; app shell and global styles 3b0fff4)

## Known issues

### DEM-12: Agenda page needed its own (blue) background
- **Resolved**: 2026-11-04 by Bojan MIjatovic (Jira resolution Done). The fix is in pull request https://github.com/Bojan-Mijatovic/MediAgenda/pull/6 (branch `DEM-12`). When this entry was written, it was not yet merged into `main`.
- **Symptom**: this was a change request, not a defect. The reporter asked for a blue background on `http://localhost:4200/agenda` only. Prenotazioni, Pazienti and Report had to stay as they were. Before the fix, `/agenda` had the same light grey `#f4f6f8` background as every other page. The reproduction test failed with `Agenda background should be blue, got rgb(244, 246, 248)`.
- **Root cause** (**confirmed**: commit 166aa5f and the AI fix comment on DEM-12, 2026-11-04): every page took its background from one global rule, `body { background: var(--bg) }` with `--bg: #f4f6f8`, in `frontend/src/styles.scss`. `main.content` in `app.component.ts` has no background of its own, so the body colour shows through on every route. There was no per-page hook, so `/agenda` could not have its own colour.
- **Fix** (commit 166aa5f):
  - `frontend/src/styles.scss`: new token `--agenda-bg: #1565c0` and a rule `body.agenda-page { background: var(--agenda-bg); }`.
  - `search-mask.component.ts`: `SearchMaskComponent` injects `DOCUMENT`, adds the `agenda-page` class to `document.body` in its constructor and removes it in `ngOnDestroy()` (the class now implements `OnDestroy`). Only `/agenda` is blue, and the other pages keep `#f4f6f8`.
  - Regression test `e2e/tests/DEM-12.spec.ts` (commit cf1fd11). It fails before the fix and passes after it. See [e2e](e2e.md).
  - Verification reported in the Jira fix comment: regression test failed before the fix, all browser tests passed after it (2 passed, 0 failed), frontend build passed. Before and after screenshots (`before.png`, `after.png`) are attached to the ticket.
- **How to verify**: run `npx playwright test tests/DEM-12.spec.ts` in `e2e/`. The test checks that `/agenda` is blue and that Prenotazioni, Pazienti and Report, opened from the side menu, are back to `rgb(244, 246, 248)`. By hand: open `/agenda`, then use the side menu to go to another page. The background must turn back to light grey, so the `agenda-page` class has been removed from `<body>`.
- **Prevent recurrence**:
  - **DEM-11** (same reporter, still To Do) asks for a **red** background on the same page. Its draft PR #5 (commit 196aead) changes the same lines with `--agenda-bg: #d32f2f`. Only one of the two should be merged. The AI analysis comments on DEM-12 assumed that DEM-12 replaces DEM-11. **Assumed**: no Jira link or comment confirms it, so DEM-11 and PR #5 still need to be closed or relinked.
  - The exact shade of blue was not set in the ticket. `#1565c0` was picked by the fix (**assumed** to be acceptable, because the ticket was resolved after the before/after screenshots were posted).
  - If another page needs its own background, use the same pattern: a token and a `body.<page>` rule in `styles.scss`, with the class added and removed by the page component. Always remove the class in `ngOnDestroy`, or the colour leaks onto the next page (**assumed**: design note drawn from this fix).
- **Related**: DEM-11 (same request, red, conflicting draft PR #5). Global styles in [frontend/src](frontend-src.md). Regression test in [e2e](e2e.md).
