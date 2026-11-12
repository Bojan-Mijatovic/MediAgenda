# backend/src/main/java/com/mediagenda/resource

Backend module for agenda resources: the providers ("erogatori") inside a structure, such as `CA_CARDIOLOGIA`, that operators pick from the "Risorse" list. It exposes `GET /api/resources?structureIds=A,B`, which returns the providers of the given structures ordered by code. Each provider row in the `resources` table (Flyway `V1__structures_resources_timeslots.sql`, seed data in `V2__seed_agenda.sql`) has an `active` flag.

**Key files**:
- `AgendaResource.java`: JPA entity for the `resources` table (`code`, `description`, `structure_id`, `active`).
- `AgendaResourceController.java`: REST controller for `GET /api/resources`.
- `AgendaResourceService.java`: business logic; `forStructures` decides which providers are returned.
- `AgendaResourceRepository.java`: Spring Data repository with the derived queries (`findByStructureIdInOrderByCodeAsc`, `findByStructureIdInAndActiveTrueOrderByCodeAsc`).

**People who know it**: Davide Greco (backend skeleton, 7dd7ad7; DEM-4 fix, c89de9a)

## Known issues

### DEM-4: Resources endpoint returns inactive erogatori
- **Type**: bug
- **Resolved**: 2026-11-04 by Davide Greco (fix commit c89de9a, dated 2026-07-08)
- **Symptom**: `GET /api/resources` returned providers that are no longer active (for example `MS_ALLERGOLOGIA`, seeded with `active = FALSE` in structure `SVIL_MS_VISITE`), and operators could select them in the "Risorse" list. Reported in the COLLAUDO (test) environment, per the ticket label.
- **Search terms**: `/api/resources`, `GET /api/resources`, `Risorse`, `erogatori inattivi`, `erogatore non attivo`, `inactive erogatori`, `inactive providers shown`, `inactive resources selectable`, `MS_ALLERGOLOGIA`, `AgendaResourceService`, `findByStructureIdInAndActiveTrue`, `active flag ignored`, `risorse disattivate visibili`
- **Root cause**: **confirmed** (commit c89de9a; comment by Davide Greco, relayed on the ticket on 2026-11-04): `AgendaResourceService.forStructures` called `findByStructureIdInOrderByCodeAsc`, which filters only by structure and ignores the `active` column, so inactive providers were returned along with the active ones. The repository already had the filtered query `findByStructureIdInAndActiveTrueOrderByCodeAsc`, but the service did not use it.
- **Fix**: commit c89de9a changed `backend/src/main/java/com/mediagenda/resource/AgendaResourceService.java` so that `forStructures` calls `findByStructureIdInAndActiveTrueOrderByCodeAsc`, returning only active providers, and documented the rule in the method's Javadoc.
- **How to verify**: call `GET /api/resources?structureIds=SVIL_MS_VISITE` against a database with the V2 seed data: `MS_ALLERGOLOGIA` must not be in the response, while the active providers `MS_DERMATOLOGIA` and `MS_ORTOPEDIA` still are. In the UI, the "Risorse" list must not offer `MS_ALLERGOLOGIA`.
- **Prevent recurrence**: none mentioned in the ticket or commit. **Assumed** suggestions: add a service or controller test asserting that inactive providers are excluded, and consider removing the unfiltered `findByStructureIdInOrderByCodeAsc` (no other code in `backend/` calls it after c89de9a), so it cannot be picked by mistake again.
- **Related**: none linked in Jira.
