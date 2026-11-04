# frontend/src/app/features/agenda

The Agenda search mask of the Angular frontend. The operator picks one or more structures in the "Struttura" field (`app-structure-autocomplete`). `AgendaSearchStore` keeps the list of selected structure ids and loads the resources list and the time slot table for them in one `forkJoin`. Since DEM-2 the store accumulates several structure ids, and the backend time slot search accepts a list of `structureIds`. The footer PULISCI button resets the store and empties the field (DEM-5).

**Key files**:
- `frontend/src/app/features/agenda/state/agenda-search.store.ts`: search state (`selectedStructureIds`, `resources`, `timeSlots`, `loading`), with `selectStructure()`, `deselectStructure()` (DEM-10), `load()` and `reset()` (DEM-5)
- `frontend/src/app/features/agenda/search-mask/search-mask.component.ts` / `.html`: the mask. It wires the autocomplete's `structureSelected` / `structureCleared` events and the footer PULISCI to the store
- `frontend/src/app/features/agenda/services/agenda-api.service.ts`: HTTP calls for resources and structure time slots (`POST /api/agenda/structure-timeslots`)
- `frontend/src/app/features/agenda/results/resources-list.component.ts`: resources table
- `frontend/src/app/features/agenda/results/timeslot-table.component.ts`: time slot table, sorted by weekday and start time (DEM-6)

**People who know it**: Sara Colombo (original mask 67fbfa6, DEM-2 860227d, DEM-5 4272be6), Marta Ricci (DEM-6 499dec1)

## Known issues

### DEM-10: Clearing Struttura by keyboard keeps the old structureId
- **Resolved**: 2026-11-04 by Bojan MIjatovic (Jira resolution). Fix in pull request https://github.com/Bojan-Mijatovic/MediAgenda/pull/3 (branch `DEM-10`). At the time of writing it was not yet merged into `main`.
- **Symptom**: environment SVIL. Pick SVIL_MS_VISITE in "Struttura", empty the field with the keyboard, then pick another structure (for example TEST_GEN_25). The StructuretimeSlot service (`POST /api/agenda/structure-timeslots`) receives both structureIds, so the time slot table shows rows from both structures, even though the field shows only one. The reproduction test showed `["SVIL_MS_VISITE", "TEST_GEN_25"]` where `["TEST_GEN_25"]` was expected.
- **Root cause** (**confirmed**: commit 4d408b9 and the AI fix comment on DEM-10, 2026-11-04): `StructureAutocompleteComponent.onInput()` reset only its local `selected` when the text changed and emitted nothing. `AgendaSearchStore.selectedStructureIds` kept the old id. Because `selectStructure()` appends ids (DEM-2 multi-structure behaviour), the next pick sent the old and the new id to the time slot and resources services. DEM-5 had fixed only the PULISCI path (`reset()`), and the manual-clear path never reached it.
- **Fix** (commit 4d408b9):
  - `structure-autocomplete.component.ts`: new `@Output() structureCleared`, emitted with the previous structure when the text no longer matches the picked structure.
  - `search-mask.component.html` / `.ts`: binds `(structureCleared)` to a new `onStructureCleared()`.
  - `agenda-search.store.ts`: new `deselectStructure()`. It removes the id, then reloads if ids remain, or empties `resources` and `timeSlots` if none are left.
  - The DEM-2 accumulation in `selectStructure()` and the DEM-5 `reset()` are unchanged.
  - Regression test `e2e/tests/DEM-10.spec.ts` (commit 1bd7e2d) fails before the fix and passes after it.
- **How to verify**: run the Playwright test `e2e/tests/DEM-10.spec.ts`: the last time slot request must be `['TEST_GEN_25']` and the resources only `TG_LABORATORIO`, `TG_RADIOLOGIA`. Manually on SVIL: repeat the ticket steps and check in the browser network tab that `structure-timeslots` carries only the structure now in the field.
- **Prevent recurrence**:
  - Every path that empties or changes the Struttura field (PULISCI, keyboard, any future "x" button) must also update `selectedStructureIds`.
  - The commit notes that the repo has no separate DEM-5 PULISCI e2e test, so that path was not re-run. Adding one is a suggested follow-up (**assumed**: not tracked as a ticket).
  - Open question from the analysis: is the Struttura field meant to be single-select, or should it keep DEM-2's multi-structure accumulation? The fix keeps multi-select and removes only the edited structure.
- **Related**: same symptom as **DEM-5** (old structureId still sent after PULISCI, fixed in 4272be6), reached through a different path. The problem **recurred** because DEM-5 fixed only the PULISCI path. Both come from the DEM-2 change (860227d) that made the store accumulate structure ids. See also [structure-autocomplete](frontend-src-app-shared-components-structure-autocomplete.md) and [e2e](e2e.md).

### DEM-5: PULISCI left the old structureId in the search
- **Resolved**: 2026-09-22 by Sara Colombo (commit 4272be6). Recorded retroactively while documenting DEM-10.
- **Symptom**: after PULISCI, the next search still sent the previous structureId (**assumed** from the commit message: the DEM-5 ticket text was not read).
- **Root cause**: `AgendaSearchStore.reset()` did not clear `selectedStructureIds`, and PULISCI did not empty the Struttura field (commit 4272be6).
- **Fix**: `reset()` now also clears `selectedStructureIds`, and `onClean()` calls `StructureAutocompleteComponent.clear()` (commit 4272be6).
- **Related**: recurred through the keyboard path as **DEM-10** (see above).
