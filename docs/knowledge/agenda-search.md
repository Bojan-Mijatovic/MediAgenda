# Agenda search

**Code**: `frontend/src/app/features/agenda/`, `frontend/src/app/shared/components/`, `frontend/src/app/shared/services/structure`, `backend/src/main/java/com/mediagenda/structure/`, `backend/src/main/java/com/mediagenda/resource/`, `backend/src/main/java/com/mediagenda/timeslot/`

Backend module for agenda resources: the providers ("erogatori") inside a structure, such as `CA_CARDIOLOGIA`, that operators pick from the "Risorse" list. It exposes `GET /api/resources?structureIds=A,B`, which returns the providers of the given structures ordered by code. Each provider row in the `resources` table (Flyway `V1__structures_resources_timeslots.sql`, seed data in `V2__seed_agenda.sql`) has an `active` flag.

Backend module for healthcare facilities ("Strutture"), such as `SVIL_MS_VISITE`. It exposes `GET /api/structures?q=...`, which backs the shared "Struttura" autocomplete in the frontend (`StructureApiService.search`) and returns at most 10 structures whose code or name contains the typed text, ordered by code. Structures live in the `structures` table (Flyway `V1__structures_resources_timeslots.sql`, seed data in `V2__seed_agenda.sql`).

The Angular feature behind the **Agenda** search mask (route `/agenda`). The operator picks one or more structures in the "Struttura" autocomplete. `AgendaSearchStore` keeps the list of selected structure IDs and loads, in parallel, the providers ("Risorse", `GET /api/resources?structureIds=…`) and the structure time slots (`POST /api/agenda/structure-timeslots` with `{ structureIds }`). The footer actions are CERCA (search again) and PULISCI (clear).

The shared "Struttura" input. The operator types at least 2 characters, the component queries `StructureApiService.search` (debounced 250 ms) and shows suggestions, and picking one emits `structureSelected`. It keeps its own `text`, `selected` and `suggestions` state. Since DEM-5 it exposes `clear()` so a parent can empty it.

**Key files**:
- `AgendaResource.java`: JPA entity for the `resources` table (`code`, `description`, `structure_id`, `active`).
- `AgendaResourceController.java`: REST controller for `GET /api/resources`.
- `AgendaResourceService.java`: business logic; `forStructures` decides which providers are returned.
- `AgendaResourceRepository.java`: Spring Data repository with the derived queries (`findByStructureIdInOrderByCodeAsc`, `findByStructureIdInAndActiveTrueOrderByCodeAsc`).
- `Structure.java`: JPA entity for the `structures` table (`id` = structure code, `name`, `city`).
- `StructureController.java`: REST controller for `GET /api/structures`; passes `q` to the repository as both the code and the name filter.
- `StructureRepository.java`: Spring Data repository with the derived search query `findTop10ByIdContainingIgnoreCaseOrNameContainingIgnoreCaseOrderByIdAsc`.
- `frontend/src/app/features/agenda/search-mask/search-mask.component.ts`: the search mask page. It wires the Struttura autocomplete, the footer actions (`onSearch`, `onClean`) and the result tables, and provides `AgendaSearchStore`.
- `frontend/src/app/features/agenda/state/agenda-search.store.ts`: per-mask state (signals `selectedStructureIds`, `resources`, `timeSlots`, `loading`), plus `selectStructure`, `load` and `reset`.
- `frontend/src/app/features/agenda/services/agenda-api.service.ts`: HTTP client for the resources and structure time slot endpoints.
- `frontend/src/app/features/agenda/results/resources-list.component.ts`: the "Risorse" list.
- `frontend/src/app/features/agenda/results/timeslot-table.component.ts`: the time slot table.
- `frontend/src/app/shared/components/structure-autocomplete/structure-autocomplete.component.ts`: input handling, suggestions, `choose()` and `clear()`.
- `frontend/src/app/shared/components/structure-autocomplete/structure-autocomplete.component.html`: the field and suggestion list.

**People who know it**: Davide Greco (backend skeleton, 7dd7ad7; DEM-4 fix, c89de9a; backend skeleton, 7dd7ad7; DEM-22 fix, 487212c), Sara Colombo (initial mask 65ea5b9; DEM-2 0fa0a01, DEM-5 3c2ab1d, DEM-21 d7404c3; initial component 65ea5b9; DEM-5 3c2ab1d), Marta Ricci (DEM-6 e09a249; reviewed DEM-5), Elena Conti (verified DEM-5 on SVIL)

## Known issues

### DEM-22: Struttura autocomplete ignores lower-case names
- **Type**: bug
- **Resolved**: 2026-11-06 by Davide Greco (fix commit 487212c, dated 2026-03-16)
- **Symptom**: in the Agenda search mask (`/agenda`), typing a structure name in lower case in the "Struttura" field (for example `sviluppo`) found nothing, while the same name in upper case (`SVILUPPO`) or a part of the code (`svil`) worked. Reported in the COLLAUDO (test) environment, per the ticket label.
- **Search terms**: `Struttura`, `/agenda`, `/api/structures`, `GET /api/structures`, `autocomplete struttura`, `struttura non trovata`, `ricerca struttura minuscolo`, `nessun risultato`, `structure not found`, `structure search case sensitive`, `lower case name not found`, `autocomplete finds nothing`, `StructureRepository`, `NameContainingIgnoreCase`, `findTop10ByIdContainingIgnoreCaseOrNameContaining`
- **Root cause**: **confirmed** (commit 487212c; comment by Davide Greco, relayed on the ticket on 2026-11-06): the derived query `findTop10ByIdContainingIgnoreCaseOrNameContainingOrderByIdAsc` in `StructureRepository` applied `IgnoreCase` only to the code (`Id`) part; the name part (`NameContaining`) was case-sensitive, so a lower-case search did not match names stored in upper or mixed case.
- **Fix**: commit 487212c renamed the derived query to `findTop10ByIdContainingIgnoreCaseOrNameContainingIgnoreCaseOrderByIdAsc` in `backend/src/main/java/com/mediagenda/structure/StructureRepository.java` and updated the call in `backend/src/main/java/com/mediagenda/structure/StructureController.java`, so the name match also ignores case.
- **How to verify**: with the V2 seed data, `GET /api/structures?q=poliambulatorio` must return `SVIL_MS_VISITE` (name "Poliambulatorio Visite Specialistiche"; the match is on the name only). The same query in upper case (`POLIAMBULATORIO`) must return the same result. In the UI, typing `poliambulatorio` in the "Struttura" field must suggest that structure.
- **Test**: none: the fix added or changed no test
- **Prevent recurrence**: none mentioned in the ticket or commit. **Assumed** suggestion: add a repository or controller test that searches by a name in a different case from the stored one, since Spring Data applies `IgnoreCase` per property and it is easy to miss one.
- **Related**: none linked in Jira. The frontend field is documented in [Agenda search](agenda-search.md).

### DEM-21: Risorse list shows the code instead of the description
- **Type**: bug
- **Resolved**: 2026-11-06 (ticket closed as Done); fix commit d7404c3 by Sara Colombo, 2026-03-02
- **Symptom**: on the Agenda search mask (`/agenda`), the "Risorse" table showed the provider code in both the Codice and Descrizione columns (e.g. `MS_CARDIOLOGIA | MS_CARDIOLOGIA`), so operators could not tell the providers apart. Reported in COLLAUDO (test), per the ticket label.
- **Search terms**: `Risorse`, `Descrizione`, `Codice`, `/agenda`, `MS_CARDIOLOGIA`, `resources-list.component.ts`, `r.code`, `r.description`, `provider description missing`, `resource list shows code twice`, `description column shows the code`, `erogatore senza descrizione`, `colonna Descrizione mostra il codice`, `lista Risorse mostra il codice`
- **Root cause**: **confirmed** (comment by Sara Colombo, relayed on the ticket on 2026-11-06; commit d7404c3): the row template in `resources-list.component.ts` interpolated `{{ r.code }}` in the Descrizione cell as well as in the Codice cell, instead of `{{ r.description }}`. The `AgendaResource` model already carries `description`, so the data was there but not rendered. Per git history, the wrong binding was there since the component was first written in 65ea5b9 (initial Agenda search mask).
- **Fix**: commit d7404c3 changed `frontend/src/app/features/agenda/results/resources-list.component.ts` so the third cell renders `{{ r.description }}`.
- **How to verify**: on `/agenda` select a structure (e.g. `SVIL_MS_VISITE`): each row of the Risorse table must show the code in Codice and the provider's name (the `description` returned by `GET /api/resources`) in Descrizione, not the code twice.
- **Test**: none: the fix added or changed no test
- **Prevent recurrence**: none mentioned in the ticket or commit. **Assumed** suggestion: a component or e2e test asserting that the Descrizione column shows the `description` field.
- **Related**: none linked in Jira. Same "Risorse" list as DEM-4 (backend filter on inactive providers, see [Agenda search](agenda-search.md)), but a different cause.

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
- **Test**: none: the fix added or changed no test
- **Prevent recurrence**: Marta Ricci noted in review that the operator can also empty the Struttura field by hand, and that path does not go through `reset()`, so the same clearing may be needed there. In the current code `StructureAutocompleteComponent.onInput` only drops its own `selected` badge and emits nothing, so the store's `selectedStructureIds` keeps the old ID (**assumed**: read from the code, not confirmed by a test or a ticket). No follow-up ticket is referenced.
- **Related**: DEM-2 (multi-structure search that made the store accumulate structure IDs, commit 0fa0a01). See also [Agenda search](agenda-search.md).

### DEM-4: Resources endpoint returns inactive erogatori
- **Type**: bug
- **Resolved**: 2026-11-04 by Davide Greco (fix commit c89de9a, dated 2026-07-08)
- **Symptom**: `GET /api/resources` returned providers that are no longer active (for example `MS_ALLERGOLOGIA`, seeded with `active = FALSE` in structure `SVIL_MS_VISITE`), and operators could select them in the "Risorse" list. Reported in the COLLAUDO (test) environment, per the ticket label.
- **Search terms**: `/api/resources`, `GET /api/resources`, `Risorse`, `erogatori inattivi`, `erogatore non attivo`, `inactive erogatori`, `inactive providers shown`, `inactive resources selectable`, `MS_ALLERGOLOGIA`, `AgendaResourceService`, `findByStructureIdInAndActiveTrue`, `active flag ignored`, `risorse disattivate visibili`
- **Root cause**: **confirmed** (commit c89de9a; comment by Davide Greco, relayed on the ticket on 2026-11-04): `AgendaResourceService.forStructures` called `findByStructureIdInOrderByCodeAsc`, which filters only by structure and ignores the `active` column, so inactive providers were returned along with the active ones. The repository already had the filtered query `findByStructureIdInAndActiveTrueOrderByCodeAsc`, but the service did not use it.
- **Fix**: commit c89de9a changed `backend/src/main/java/com/mediagenda/resource/AgendaResourceService.java` so that `forStructures` calls `findByStructureIdInAndActiveTrueOrderByCodeAsc`, returning only active providers, and documented the rule in the method's Javadoc.
- **How to verify**: call `GET /api/resources?structureIds=SVIL_MS_VISITE` against a database with the V2 seed data: `MS_ALLERGOLOGIA` must not be in the response, while the active providers `MS_DERMATOLOGIA` and `MS_ORTOPEDIA` still are. In the UI, the "Risorse" list must not offer `MS_ALLERGOLOGIA`.
- **Test**: none: the fix added or changed no test
- **Prevent recurrence**: none mentioned in the ticket or commit. **Assumed** suggestions: add a service or controller test asserting that inactive providers are excluded, and consider removing the unfiltered `findByStructureIdInOrderByCodeAsc` (no other code in `backend/` calls it after c89de9a), so it cannot be picked by mistake again.
- **Related**: none linked in Jira.
