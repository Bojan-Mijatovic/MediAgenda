# frontend/src/app/features/agenda

The Agenda feature of the Angular frontend, served at `/agenda`. `SearchMaskComponent` is the search mask: the user searches by structure (Struttura autocomplete), agenda or provider, and the results come back as a resources list and a time slot table. `AgendaSearchStore` holds the search state (selected structures, results), and `AgendaApiService` calls the backend agenda and resources endpoints. The footer actions (CERCA / PULISCI) come from the shared `footer-actions` component.

**Key files**:
- `search-mask/search-mask.component.ts` / `.html`: the `/agenda` page (search mask, footer actions); since DEM-20 it also toggles the `page-agenda` class on `<body>`
- `state/agenda-search.store.ts`: search state (selected structures, `structureIds`, results)
- `services/agenda-api.service.ts`: HTTP calls for structures, resources and time slots
- `results/resources-list.component.ts`: the Risorse list
- `results/timeslot-table.component.ts`: the time slot table (sorted by weekday and start time, DEM-6)

**People who know it**: Sara Colombo (search mask 67fbfa6, DEM-2 860227d, DEM-5 4272be6), Marta Ricci (DEM-6 499dec1, app shell 3b0fff4)

## Known issues

### DEM-20: Agenda page background should be black
- **Resolved**: 2026-11-05 (Jira resolution: Done). Fix by Ticket Intelligence Agent in PR [#10](https://github.com/Bojan-Mijatovic/MediAgenda/pull/10), branch `DEM-20`; not yet merged into `main` when this entry was written.
- **Symptom**: UI change request, not a defect (filed as an Epic). The reporter asked for the background of `http://localhost:4200/agenda` to be black; it was light grey `#f4f6f8` (`rgb(244, 246, 248)`), like every other page.
- **Root cause**: the page background is global: `frontend/src/styles.scss` sets `body { background: var(--bg) }` with `--bg: #f4f6f8`, and the Agenda page had no page-specific background (**confirmed**: commit 333e66b and the fix comment on DEM-20, 2026-11-05). Changing `--bg` itself was rejected because the sidenav link hover (`core/layout/sidenav.component.ts`) and the default `.chip` also use it, and it would turn every page black (from the AI analysis comments on DEM-20).
- **Fix**: `SearchMaskComponent` now implements `OnInit`/`OnDestroy`, injects `DOCUMENT`, adds the `page-agenda` class to `document.body` in `ngOnInit` and removes it in `ngOnDestroy`, so leaving `/agenda` restores the normal background. `frontend/src/styles.scss` gets `body.page-agenda { background: #000; }`. `--bg` is unchanged; the white `.card` sections and the footer (including PULISCI) keep their look (commit 333e66b; files `frontend/src/app/features/agenda/search-mask/search-mask.component.ts`, `frontend/src/styles.scss`). Regression test in commit 83789af (`e2e/tests/DEM-20.spec.ts`).
- **How to verify**: `cd e2e && npx playwright test tests/DEM-20.spec.ts`: asserts `body` has `background-color: rgb(0, 0, 0)` on `/agenda` (it failed before the fix with `rgb(244, 246, 248)`). Manually: open `/agenda` (black), then navigate to `/prenotazioni` or `/report` (still `#f4f6f8`) and check the sidenav hover is still readable.
- **Prevent recurrence / follow-ups**: the regression test only checks `/agenda`; the analysis suggested also asserting that another route keeps `#f4f6f8` (**assumed** still open: not in commits 83789af or 333e66b). Open question from the analysis, not answered in the ticket: only the page background, a fully dark Agenda (cards and text too), or the whole app. If an app-wide dark theme is wanted later, change theme tokens rather than adding more `body.page-*` rules (**assumed**: suggestion from the analysis, not decided). Any other page that should get its own background can follow the same body-class pattern; remember to remove the class on destroy.
- **Related**: none in Jira. See also [frontend/src](frontend-src.md) (global styles) and [e2e](e2e.md) (regression test).
