# frontend/src/app/features/agenda

The Angular feature behind the **Agenda** search mask (route `/agenda`). The operator picks one or more structures in the "Struttura" autocomplete. `AgendaSearchStore` keeps the list of selected structure IDs and loads, in parallel, the providers ("Risorse", `GET /api/resources?structureIds=…`) and the structure time slots (`POST /api/agenda/structure-timeslots` with `{ structureIds }`). The footer actions are CERCA (search again) and PULISCI (clear).

**Key files**:
- `frontend/src/app/features/agenda/search-mask/search-mask.component.ts`: the search mask page. It wires the Struttura autocomplete, the footer actions (`onSearch`, `onClean`) and the result tables, and provides `AgendaSearchStore`.
- `frontend/src/app/features/agenda/state/agenda-search.store.ts`: per-mask state (signals `selectedStructureIds`, `resources`, `timeSlots`, `loading`), plus `selectStructure`, `load` and `reset`.
- `frontend/src/app/features/agenda/services/agenda-api.service.ts`: HTTP client for the resources and structure time slot endpoints.
- `frontend/src/app/features/agenda/results/resources-list.component.ts`: the "Risorse" list.
- `frontend/src/app/features/agenda/results/timeslot-table.component.ts`: the time slot table.

**People who know it**: Sara Colombo (initial mask 65ea5b9; DEM-2 0fa0a01, DEM-5 3c2ab1d, DEM-21 d7404c3), Marta Ricci (DEM-6 e09a249; reviewed DEM-5), Elena Conti (verified DEM-5 on SVIL)

## Known issues

### DEM-21: Risorse list shows the code instead of the description
- **Type**: bug
- **Resolved**: 2026-11-06 (ticket closed as Done); fix commit d7404c3 by Sara Colombo, 2026-03-02
- **Symptom**: on the Agenda search mask (`/agenda`), the "Risorse" table showed the provider code in both the Codice and Descrizione columns (e.g. `MS_CARDIOLOGIA | MS_CARDIOLOGIA`), so operators could not tell the providers apart. Reported in COLLAUDO (test), per the ticket label.
- **Search terms**: `Risorse`, `Descrizione`, `Codice`, `/agenda`, `MS_CARDIOLOGIA`, `resources-list.component.ts`, `r.code`, `r.description`, `provider description missing`, `resource list shows code twice`, `description column shows the code`, `erogatore senza descrizione`, `colonna Descrizione mostra il codice`, `lista Risorse mostra il codice`
- **Root cause**: **confirmed** (comment by Sara Colombo, relayed on the ticket on 2026-11-06; commit d7404c3): the row template in `resources-list.component.ts` interpolated `{{ r.code }}` in the Descrizione cell as well as in the Codice cell, instead of `{{ r.description }}`. The `AgendaResource` model already carries `description`, so the data was there but not rendered. Per git history, the wrong binding was there since the component was first written in 65ea5b9 (initial Agenda search mask).
- **Fix**: commit d7404c3 changed `frontend/src/app/features/agenda/results/resources-list.component.ts` so the third cell renders `{{ r.description }}`.
- **How to verify**: on `/agenda` select a structure (e.g. `SVIL_MS_VISITE`): each row of the Risorse table must show the code in Codice and the provider's name (the `description` returned by `GET /api/resources`) in Descrizione, not the code twice.
- **Prevent recurrence**: none mentioned in the ticket or commit. **Assumed** suggestion: a component or e2e test asserting that the Descrizione column shows the `description` field.
- **Related**: none linked in Jira. Same "Risorse" list as DEM-4 (backend filter on inactive providers, see [backend/src/main/java/com/mediagenda/resource](backend-src-main-java-com-mediagenda-resource.md)), but a different cause.

### DEM-5: PULISCI does not clear the Struttura selection
- **Type**: bug
- **Resolved**: 2026-11-04 (ticket closed as Done); fix commit 3c2ab1d by Sara Colombo, 2026-09-22
- **Symptom**: on the Agenda search mask (`/agenda`, SVIL), after clicking **PULISCI** in the footer the Struttura field looked empty, but the next search still sent the previous `structureId` to the structure time slot service, so the time slot table mixed two structures (e.g. `SVIL_MS_VISITE` → PULISCI → `TEST_GEN_25` showed slots of both).
- **Search terms**: `PULISCI`, `Struttura`, `/agenda`, `structureId`, `structureIds`, `StructuretimeSlot`, `structure-timeslots`, `AgendaSearchStore.reset`, `clear button does not clear structure`, `time slot table mixes two structures`, `old structure still sent after clear`, `PULISCI non pulisce il campo Struttura`, `tabella timeSlot mescola due strutture`
- **Root cause**: `AgendaSearchStore.reset()` cleared only `resources` and `timeSlots`, not `selectedStructureIds`, and the Struttura autocomplete kept its own `selected` value. Since DEM-2 the store appends every selected structure to `selectedStructureIds`, so the old structure stayed in the request after PULISCI. (**confirmed**: comment by Sara Colombo on the ticket, and commit 3c2ab1d)
- **Fix** (commit 3c2ab1d):
  - `agenda-search.store.ts`: `reset()` now also does `selectedStructureIds.set([])`.
  - `search-mask.component.ts`: gets the field with `@ViewChild(StructureAutocompleteComponent)`, and `onClean()` calls `structureField?.clear()` after `store.reset()`.
  - `frontend/src/app/shared/components/structure-autocomplete/structure-autocomplete.component.ts`: new public `clear()` that empties `text`, `selected` and `suggestions` and pushes `''` to the query stream.
- **How to verify**: on `/agenda` select `SVIL_MS_VISITE`, click PULISCI, then select `TEST_GEN_25`. The `structure-timeslots` request (and `/api/resources`) must carry only `TEST_GEN_25`, and the time slot table must show only that structure. Verified this way on SVIL by Elena Conti (ticket comment).
- **Prevent recurrence**: Marta Ricci noted in review that the operator can also empty the Struttura field by hand, and that path does not go through `reset()`, so the same clearing may be needed there. In the current code `StructureAutocompleteComponent.onInput` only drops its own `selected` badge and emits nothing, so the store's `selectedStructureIds` keeps the old ID (**assumed**: read from the code, not confirmed by a test or a ticket). No follow-up ticket is referenced.
- **Related**: DEM-2 (multi-structure search that made the store accumulate structure IDs, commit 0fa0a01). See also [frontend/src/app/shared/components/structure-autocomplete](frontend-src-app-shared-components-structure-autocomplete.md).
