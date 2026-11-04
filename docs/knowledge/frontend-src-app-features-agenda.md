# frontend/src/app/features/agenda

The Agenda search mask of the Angular frontend, lazy-loaded on the `/agenda` route (the default route, see `frontend/src/app/app.routes.ts`). The operator picks one or more structures in the "Struttura" field (`app-structure-autocomplete`). `AgendaSearchStore` keeps the list of selected structure ids and loads the resources list and the time slot table for them. The footer PULISCI button resets the store and empties the field (DEM-5). Since DEM-13, the mask also gives the page its own light yellow background while it is shown.

**Key files**:
- `frontend/src/app/features/agenda/search-mask/search-mask.component.ts` / `.html`: the mask (`SearchMaskComponent`). It wires the autocomplete and the footer PULISCI to the store, and adds or removes the `agenda-page` class on `<body>` (DEM-13)
- `frontend/src/app/features/agenda/state/agenda-search.store.ts`: search state (selected structures, resources, time slots, loading), with `selectStructure()`, `load()` and `reset()`
- `frontend/src/app/features/agenda/services/agenda-api.service.ts`: HTTP calls for resources and structure time slots (`POST /api/agenda/structure-timeslots`)
- `frontend/src/app/features/agenda/results/resources-list.component.ts`: resources table
- `frontend/src/app/features/agenda/results/timeslot-table.component.ts`: time slot table, sorted by weekday and start time (DEM-6)

**People who know it**: Sara Colombo (original mask 67fbfa6, DEM-2, DEM-5 4272be6), Marta Ricci (DEM-6 499dec1; app shell and global styles 3b0fff4)

## Known issues

### DEM-13: Agenda page background must be light yellow
- **Resolved**: 2026-11-04 (Jira resolution Done; the ticket has no assignee, reporter Bojan MIjatovic). The fix is in pull request https://github.com/Bojan-Mijatovic/MediAgenda/pull/8 (branch `DEM-13`). When this entry was written, it was not yet merged into `main`.
- **Symptom**: a change request filed as a Bug, nothing was broken. The reporter asked for a light yellow background (`#fff8e1`) on `http://localhost:4200/agenda` only; Prenotazioni, Pazienti and Report had to stay as they were. Before the fix, `/agenda` had the same light grey `#f4f6f8` as every other page. The reproduction test failed with `Expected: "rgb(255, 248, 225)"  Received: "rgb(244, 246, 248)"`.
- **Root cause** (**confirmed**: commit 2aad851 and the AI fix comment on DEM-13, 2026-11-04): every page took its background from one global rule, `body { background: var(--bg) }` with `--bg: #f4f6f8`, in `frontend/src/styles.scss`. `main.content` has no background of its own, so the body colour shows through on every route, and there was no per-page hook for `/agenda`. `--bg` is also used for the sidenav link hover, so changing it globally was not an option.
- **Fix** (commit 2aad851):
  - `frontend/src/styles.scss`: new token `--agenda-bg: #fff8e1` and a rule `body.agenda-page { background: var(--agenda-bg); }`. `--bg` is unchanged, so the other pages and the sidenav hover look as before.
  - `search-mask.component.ts`: `SearchMaskComponent` injects `DOCUMENT`, adds the `agenda-page` class to `document.body` in its constructor and removes it in `ngOnDestroy()` (the class now implements `OnDestroy`).
  - Regression test `e2e/tests/DEM-13.spec.ts` (commit 8800776), which fails before the fix. See [e2e](e2e.md).
  - Verification reported in the Jira fix comment: regression test failed before the fix, all browser tests passed after it (2 passed, 0 failed), frontend build passed. Before and after screenshots are attached to the ticket.
- **How to verify**: in `e2e/`, run `npx playwright test tests/DEM-13.spec.ts`. It checks `rgb(255, 248, 225)` behind the Agenda search mask and on `<body>`, and `rgb(244, 246, 248)` on Prenotazioni, Pazienti and Report opened from the side menu. By hand: open `/agenda` (light yellow), then go to another page from the side menu; the background must turn back to light grey, meaning the `agenda-page` class was removed from `<body>`.
- **Prevent recurrence**:
  - **DEM-11** (red, `#d32f2f`, draft PR #5, commit 196aead) and **DEM-12** (blue, `#1565c0`, PR #6, commit 166aa5f) ask for a different colour on the same page and change the same lines with the same pattern. Only one of the three PRs can be merged. The AI analysis comments on DEM-13 asked to confirm the final colour and close or relink the others. **Assumed**: DEM-13 (light yellow) is the final choice because it is the latest resolved request; no Jira link or comment confirms this, so PR #5 and PR #6 still need a decision. The analysis also suggested retiring the colour assertions in `DEM-11.spec.ts` / `DEM-12.spec.ts`, since they will contradict `DEM-13.spec.ts` once merged.
  - If another page needs its own background, use the same pattern: a token and a `body.<page>` rule in `styles.scss`, with the class added and removed by the page component. Always remove the class in `ngOnDestroy`, or the colour leaks onto the next page (**assumed**: design note drawn from this fix).
  - The analysis suggested checking by hand that the cards and footer stay readable on the yellow background (**assumed** done: not reported in the fix comment).
- **Related**: DEM-11, DEM-12 (same request with other colours, conflicting PRs #5 and #6). Global styles in [frontend/src](frontend-src.md). Regression test in [e2e](e2e.md).
