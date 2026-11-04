# frontend/src/app/shared/components/structure-autocomplete

The shared "Struttura" autocomplete field. After at least 2 typed characters (250 ms debounce) it queries `StructureApiService.search()` and shows suggestions. It emits `structureSelected` when the operator picks one and `structureCleared` (since DEM-10) when the operator edits the text away from the picked structure. `clear()` empties the field and is used by the Agenda footer PULISCI (DEM-5).

**Key files**:
- `frontend/src/app/shared/components/structure-autocomplete/structure-autocomplete.component.ts`: the logic (`onInput()`, `choose()`, `clear()`, `structureSelected` / `structureCleared` outputs)
- `frontend/src/app/shared/components/structure-autocomplete/structure-autocomplete.component.html`: template

**People who know it**: Sara Colombo (original component 67fbfa6, DEM-5 4272be6)

## Known issues

### DEM-10: Clearing Struttura by keyboard keeps the old structureId
The full entry is in [frontend/src/app/features/agenda](frontend-src-app-features-agenda.md#dem-10-clearing-struttura-by-keyboard-keeps-the-old-structureid). Summary: `onInput()` dropped its local selection without telling the parent. Commit 4d408b9 adds the `structureCleared` output, which the parent must handle (it now calls `AgendaSearchStore.deselectStructure()`).
