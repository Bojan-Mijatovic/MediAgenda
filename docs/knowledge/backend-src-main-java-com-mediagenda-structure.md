# backend/src/main/java/com/mediagenda/structure

Backend module for healthcare facilities ("Strutture"), such as `SVIL_MS_VISITE`. It exposes `GET /api/structures?q=...`, which backs the shared "Struttura" autocomplete in the frontend (`StructureApiService.search`) and returns at most 10 structures whose code or name contains the typed text, ordered by code. Structures live in the `structures` table (Flyway `V1__structures_resources_timeslots.sql`, seed data in `V2__seed_agenda.sql`).

**Key files**:
- `Structure.java`: JPA entity for the `structures` table (`id` = structure code, `name`, `city`).
- `StructureController.java`: REST controller for `GET /api/structures`; passes `q` to the repository as both the code and the name filter.
- `StructureRepository.java`: Spring Data repository with the derived search query `findTop10ByIdContainingIgnoreCaseOrNameContainingIgnoreCaseOrderByIdAsc`.

**People who know it**: Davide Greco (backend skeleton, 7dd7ad7; DEM-22 fix, 487212c)

## Known issues

### DEM-22: Struttura autocomplete ignores lower-case names
- **Type**: bug
- **Resolved**: 2026-11-06 by Davide Greco (fix commit 487212c, dated 2026-03-16)
- **Symptom**: in the Agenda search mask (`/agenda`), typing a structure name in lower case in the "Struttura" field (for example `sviluppo`) found nothing, while the same name in upper case (`SVILUPPO`) or a part of the code (`svil`) worked. Reported in the COLLAUDO (test) environment, per the ticket label.
- **Search terms**: `Struttura`, `/agenda`, `/api/structures`, `GET /api/structures`, `autocomplete struttura`, `struttura non trovata`, `ricerca struttura minuscolo`, `nessun risultato`, `structure not found`, `structure search case sensitive`, `lower case name not found`, `autocomplete finds nothing`, `StructureRepository`, `NameContainingIgnoreCase`, `findTop10ByIdContainingIgnoreCaseOrNameContaining`
- **Root cause**: **confirmed** (commit 487212c; comment by Davide Greco, relayed on the ticket on 2026-11-06): the derived query `findTop10ByIdContainingIgnoreCaseOrNameContainingOrderByIdAsc` in `StructureRepository` applied `IgnoreCase` only to the code (`Id`) part; the name part (`NameContaining`) was case-sensitive, so a lower-case search did not match names stored in upper or mixed case.
- **Fix**: commit 487212c renamed the derived query to `findTop10ByIdContainingIgnoreCaseOrNameContainingIgnoreCaseOrderByIdAsc` in `backend/src/main/java/com/mediagenda/structure/StructureRepository.java` and updated the call in `backend/src/main/java/com/mediagenda/structure/StructureController.java`, so the name match also ignores case.
- **How to verify**: with the V2 seed data, `GET /api/structures?q=poliambulatorio` must return `SVIL_MS_VISITE` (name "Poliambulatorio Visite Specialistiche"; the match is on the name only). The same query in upper case (`POLIAMBULATORIO`) must return the same result. In the UI, typing `poliambulatorio` in the "Struttura" field must suggest that structure.
- **Prevent recurrence**: none mentioned in the ticket or commit. **Assumed** suggestion: add a repository or controller test that searches by a name in a different case from the stored one, since Spring Data applies `IgnoreCase` per property and it is easy to miss one.
- **Related**: none linked in Jira. The frontend field is documented in [frontend/src/app/shared/components/structure-autocomplete](frontend-src-app-shared-components-structure-autocomplete.md).
