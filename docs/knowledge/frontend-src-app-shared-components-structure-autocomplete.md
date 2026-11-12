# frontend/src/app/shared/components/structure-autocomplete

The shared "Struttura" input. The operator types at least 2 characters, the component queries `StructureApiService.search` (debounced 250 ms) and shows suggestions, and picking one emits `structureSelected`. It keeps its own `text`, `selected` and `suggestions` state. Since DEM-5 it exposes `clear()` so a parent can empty it.

**Key files**:
- `frontend/src/app/shared/components/structure-autocomplete/structure-autocomplete.component.ts`: input handling, suggestions, `choose()` and `clear()`.
- `frontend/src/app/shared/components/structure-autocomplete/structure-autocomplete.component.html`: the field and suggestion list.

**People who know it**: Sara Colombo (initial component 65ea5b9; DEM-5 3c2ab1d)

## Known issues

### DEM-5: PULISCI does not clear the Struttura selection
- Commit 3c2ab1d added `clear()` (empties `text`, `selected`, `suggestions` and the query), which the Agenda footer PULISCI now calls. The full entry is in [frontend/src/app/features/agenda](frontend-src-app-features-agenda.md#dem-5-pulisci-does-not-clear-the-struttura-selection).
