# frontend/src/app/features/agenda

The Agenda search mask in the Angular frontend. The operator picks one or more structures in the **Struttura** field. The mask then loads that structure's providers ("Risorse") and its time slots. `AgendaSearchStore` holds the search state (`selectedStructureIds`, results, loading flag). `AgendaApiService` calls `/api/resources` and `/api/agenda/structure-timeslots` with the selected structureIds. The footer **PULISCI** button resets the store and empties the field.

**Key files**:
- `frontend/src/app/features/agenda/search-mask/search-mask.component.ts` / `.html`: the mask. It wires the Struttura autocomplete to the store (`onStructureSelected`, `onStructureCleared`, `onClean`, `onSearch`).
- `frontend/src/app/features/agenda/state/agenda-search.store.ts`: search state. `selectStructure()` **appends** to `selectedStructureIds` (DEM-2), `load()` calls both services, and `reset()` clears the selection and the results (DEM-5).
- `frontend/src/app/features/agenda/services/agenda-api.service.ts`: HTTP calls for resources and structure time slots.
- `frontend/src/app/features/agenda/results/timeslot-table.component.ts`: time slot table, sorted by weekday and start time (DEM-6).
- `frontend/src/app/features/agenda/results/resources-list.component.ts`: the "Risorse" list.

**People who know it**: Sara Colombo (DEM-2 860227d, DEM-5 4272be6, original mask 67fbfa6), Marta Ricci (DEM-6 499dec1, reviewed DEM-5 according to the DEM-9 AI analysis).

## Known issues

### DEM-9: Keyboard-cleared Struttura still sent old structureId
- **Resolved**: 2026-11-04 (Jira status Done, resolution Done). Fix by the Ticket Intelligence Agent in [PR #1](https://github.com/Bojan-Mijatovic/MediAgenda/pull/1), branch `DEM-9`. **Assumed**: the PR may not be merged into `main` yet. It was still open and unmerged when this entry was written.
- **Symptom**: Agenda search mask, "Struttura" mode (reported on SVIL). The operator picks a structure (e.g. `SVIL_MS_VISITE`), clears the field **with the keyboard**, then picks another one (e.g. `TEST_GEN_25`). The field shows only the new structure, but the StructuretimeSlot service (`/api/agenda/structure-timeslots`) and `/api/resources` receive **both** structureIds. As a result, the time slot and Risorse tables show mixed data from both structures.
- **Root cause** (**confirmed**: commit b729a72 and the AI fix comment on DEM-9, 2026-11-04): `StructureAutocompleteComponent.onInput()` dropped only its local `selected` value and never told the parent. As a result, `AgendaSearchStore.selectedStructureIds` kept the old id. Since DEM-2, `selectStructure()` appends every picked structure, so the next pick was added to the stale one. DEM-5 had fixed only the footer PULISCI path (`onClean()` → `store.reset()` + `structureField.clear()`). Clearing the field by hand never went through `reset()`.
- **Fix** (b729a72):
  - `structure-autocomplete.component.ts`: new `@Output() structureCleared`. `onInput()` emits it when a picked structure is edited or emptied.
  - `search-mask.component.html`: binds `(structureCleared)="onStructureCleared()"`.
  - `search-mask.component.ts`: `onStructureCleared()` calls `store.reset()`, the same reset PULISCI uses.
  - Regression test: `e2e/tests/DEM-9.spec.ts` (6783bd3). It failed before the fix with `["SVIL_MS_VISITE", "TEST_GEN_25"]`.
- **How to verify**:
  - Run `cd e2e && npx playwright test tests/DEM-9.spec.ts`. The last `timeSlotRequests` and `resourceRequests` entries must be `['TEST_GEN_25']`.
  - Manually on SVIL: pick SVIL_MS_VISITE, clear the field with the keyboard (select all + Backspace), then pick TEST_GEN_25. In DevTools, the StructuretimeSlot request must carry only `TEST_GEN_25`.
  - Also check that PULISCI (DEM-5) still works.
- **Prevent recurrence**:
  - Any new way to change or empty the Struttura field must go through `store.reset()` (or a targeted removal), because `selectStructure()` only ever appends.
  - **Assumed** (open point raised in the AI analysis, not answered in the ticket): it is not confirmed whether a manual clear should reset the whole multi-structure selection (current behaviour) or remove only one id (DEM-2 requirement).
- **Related**:
  - **DEM-5** (PULISCI didn't clean the Struttura field, 4272be6): the **same symptom through a different path**. The stale structureId came back because DEM-5 covered only the footer button. This is a recurrence.
  - **DEM-2** (860227d): introduced the append-only multi-structure selection.
  - Also documented in [structure-autocomplete](frontend-src-app-shared-components-structure-autocomplete.md) and [e2e](e2e.md).
