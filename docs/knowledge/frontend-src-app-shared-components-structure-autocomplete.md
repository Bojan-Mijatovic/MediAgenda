# frontend/src/app/shared/components/structure-autocomplete

The shared **Struttura** autocomplete field. The operator types at least 2 characters, the component searches structures (debounced, through `StructureApiService`) and shows suggestions. It emits `structureSelected` when one is picked and `structureCleared` when a picked structure is edited or emptied by hand (DEM-9). `clear()` empties the field programmatically; the Agenda footer PULISCI calls it (DEM-5).

**Key files**:
- `frontend/src/app/shared/components/structure-autocomplete/structure-autocomplete.component.ts`: input handling (`onInput`, `choose`, `clear`) and the outputs.
- `frontend/src/app/shared/components/structure-autocomplete/structure-autocomplete.component.html`: the field and suggestion list.

**People who know it**: Sara Colombo (original component 67fbfa6, DEM-5 4272be6).

## Known issues

### DEM-9: Keyboard-cleared Struttura still sent old structureId
- **Resolved**: 2026-11-04. Full entry: [frontend/src/app/features/agenda → DEM-9](frontend-src-app-features-agenda.md#dem-9-keyboard-cleared-struttura-still-sent-old-structureid).
- **Cause in this component**: `onInput()` dropped the local selection without telling the parent. The fix (b729a72) adds the `structureCleared` output. Parents that keep their own selection state must handle it.
