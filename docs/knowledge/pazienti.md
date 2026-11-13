# Pazienti

**Code**: `frontend/src/app/features/patients/`, `backend/src/main/java/com/mediagenda/patient/`

The backend patient registry ("anagrafica paziente") behind the Pazienti pages. `PatientController` serves `/api/patients`: `GET /api/patients?q=&page=&size=` searches by last name or fiscal code with paging, `GET /api/patients/{id}` reads one patient, `POST /api/patients` creates one and `PUT /api/patients/{id}` updates one. `PatientService` enforces one patient per fiscal code (case-insensitive) on create and update and throws `ConflictException`, which `common/GlobalExceptionHandler` turns into HTTP 409.

The Angular feature behind the **Pazienti** pages. `PatientSearchComponent` (route `/pazienti`) searches patients by surname or fiscal code and pages through the results, five per page. `PatientFormComponent` is the create and edit form for a patient record ("Anagrafica paziente"). `PatientApiService` wraps the backend `/api/patients` endpoints: search, get, create and update.

**Key files**:
- `backend/src/main/java/com/mediagenda/patient/PatientController.java`: the REST endpoints under `/api/patients`.
- `backend/src/main/java/com/mediagenda/patient/PatientService.java`: get, create and update, including the duplicate fiscal code check.
- `backend/src/main/java/com/mediagenda/patient/PatientRepository.java`: Spring Data queries (`findByLastNameContainingIgnoreCaseOrFiscalCodeContainingIgnoreCase`, `findByFiscalCodeIgnoreCase`).
- `backend/src/main/java/com/mediagenda/patient/PatientRequest.java` and `Patient.java`: the request body and the JPA entity.
- `backend/src/test/java/com/mediagenda/patient/PatientServiceTest.java`: service tests for the create and update rules.
- `frontend/src/app/features/patients/patient-search.component.ts`: the `/pazienti` page (search form, results table, pager). Since DEM-32 it also toggles the `page-pazienti` body class.
- `frontend/src/app/features/patients/patient-form.component.ts`: the new and edit patient form (`/pazienti/nuovo`, `/pazienti/:id`).
- `frontend/src/app/features/patients/patient-api.service.ts`: the HTTP client for `/api/patients` and the `Patient` and `PageResponse` models.

**People who know it**: Davide Greco (commits 7792d02, 63292ae, b43ed54; DEM-14, DEM-23), Sara Colombo (frontend form for DEM-14, commit c70cf29; commits e166a0f, c70cf29, 74acd34, ba0cb9e; DEM-3, DEM-14, DEM-18), Bojan Mijatović (DEM-32, DEM-33; commits 155c5c1, bc4c699)

## Known issues

### DEM-33: Pazienti background had to change from dark blue to dark red
- The full entry is in [Shared (forms, dates, layout)](shared-forms-dates-layout.md#dem-33-pazienti-background-had-to-change-from-dark-blue-to-dark-red).

### DEM-32: Pazienti page had no dark blue background
- **Type**: change request
- **Resolved**: 2026-11-06 by Bojan Mijatović (ticket closed as Done); merged into main as 155c5c1 (pull request #15).
- **Search terms**: `/pazienti`, `Pazienti`, `background`, `sfondo`, `colore di sfondo`, `page-pazienti`, `--patients-bg`, `body background`, `page background colour`, `blu scuro`, `dark blue`
- **Symptom**: this was a change request (Task), not a defect. The ticket asked for a dark blue background on `/pazienti`. The page showed the same light grey body background as every other route. The regression test reported `body background on /pazienti is rgb(244, 246, 248), expected a dark blue`.
- **Root cause**: every route used the single global body background `--bg: #f4f6f8` in `frontend/src/styles.scss`, and `PatientSearchComponent` set no page-specific background. (**confirmed**: commit d9aebf4 message and the AI analysis comments on the ticket, 2026-11-06)
- **Fix** (commit d9aebf4):
  - `frontend/src/styles.scss`: new token `--patients-bg: #0d2c54` and the rule `body.page-pazienti { background: var(--patients-bg); }`. The global `--bg` is not overridden, because the sidenav hover uses it.
  - `patient-search.component.ts`: injects `DOCUMENT`, adds the `page-pazienti` class to `<body>` in `ngOnInit` and removes it in `ngOnDestroy`, so other routes keep the default background.
  - `#0d2c54` is a **placeholder** shade, because the ticket gives no exact colour. If the product owner picks a different blue, change only the `--patients-bg` token. **Update**: DEM-33 did exactly that and replaced the dark blue with dark red `#5a0f14`; see [Shared (forms, dates, layout)](shared-forms-dates-layout.md#dem-33-pazienti-background-had-to-change-from-dark-blue-to-dark-red).
- **How to verify**: run the Playwright test `e2e/tests/DEM-32.spec.ts` (commit c8ed648). It opens `/pazienti`, checks that the body background is clearly dark blue, then navigates to Agenda and checks that the dark blue is gone. It failed before the fix. After the fix the whole browser suite passed 9 of 9 and the frontend build passed (ticket comment, 2026-11-06). Manual check: open `/pazienti` and confirm the dark blue background, then go to Agenda and confirm the grey background is back.
- **Test**: `e2e/tests/DEM-32.spec.ts`
- **Prevent recurrence**: none was mentioned in the ticket. Any future page-colour change should use the same per-page body class and token pattern rather than changing `--bg`. (**assumed**: inferred from the fix design, not stated as a rule in the ticket)
- **Related**: DEM-33 (replaced this colour). DEM-31 (`/agenda` in red) and DEM-20 (`/agenda` in black) asked for the same body-class pattern on another page and edit the same lines of `frontend/src/styles.scss`. See also [Shared (forms, dates, layout)](shared-forms-dates-layout.md).

### DEM-23: Saving a patient without changing the fiscal code fails with 409
- **Type**: bug
- **Resolved**: 2026-11-06 (Jira ticket closed as Done); fix committed on 2026-05-05 by Davide Greco (commit b43ed54)
- **Symptom**: on the patient edit form (Anagrafica paziente, `/pazienti/:id`, opened with "Modifica"), changing only a contact field such as the phone number and pressing SALVA failed. `PUT /api/patients/{id}` returned HTTP 409 with `fiscalCode: already registered for patient 12`, where 12 was the id of the patient being edited. Ticket priority High, label COLLAUDO.
- **Search terms**: `already registered for patient`, `fiscalCode: already registered`, `409`, `Conflict`, `Codice fiscale già presente in anagrafica.`, `SALVA`, `Modifica`, `Anagrafica paziente`, `/pazienti/:id`, `PUT /api/patients`, `cannot save patient`, `edit patient fails`, `duplicate fiscal code on update`, `patient conflicts with itself`, `impossibile salvare paziente`, `modifica paziente errore codice fiscale`, `codice fiscale già registrato`
- **Root cause**: `PatientService.update` looked up the request's fiscal code with `findByFiscalCodeIgnoreCase` and threw `ConflictException` for any match, without excluding the patient being updated. When the fiscal code was unchanged, the lookup found the same record, so every update that kept the fiscal code was rejected as a duplicate of itself. (**confirmed**: commit b43ed54 message and Davide Greco's comment on the ticket, 2026-11-06)
- **Fix**: commit b43ed54, `backend/src/main/java/com/mediagenda/patient/PatientService.java`: the duplicate check in `update` now has `.filter(other -> !other.getId().equals(id))`, so only a *different* patient with the same fiscal code causes a 409. `create` is unchanged and still rejects any existing fiscal code. Test `PatientServiceTest.updatesContactsAndKeepsTheId` (`backend/src/test/java/com/mediagenda/patient/PatientServiceTest.java`) updates a patient while keeping its fiscal code and checks that the id is kept and the new values are saved.
- **How to verify**: run the backend tests (`PatientServiceTest`, including `updatesContactsAndKeepsTheId` and the existing duplicate-on-create test). Manually: open an existing patient from `/pazienti` with Modifica, change only the phone number, press SALVA, and check that it saves without an error. Then change the fiscal code to one of another patient and check that the 409 still appears. (**assumed**: manual steps derived from the ticket description and the code)
- **Test**: `backend/src/test/java/com/mediagenda/patient/PatientServiceTest.java` (`updatesContactsAndKeepsTheId`)
- **Prevent recurrence**: none was mentioned in the ticket or the commit. Any uniqueness check on update should exclude the record being updated. (**assumed**: general lesson drawn from the fix)
- **Related**: DEM-14 (patient registry form and API, commits 63292ae and c70cf29, which introduced the update endpoint and the check). On the frontend side, `patient-form.component.ts` maps any 409 to "Codice fiscale già presente in anagrafica."; see [Pazienti](pazienti.md).

### DEM-3: Pazienti paging indicator wrong after a new search
- **Type**: bug
- **Resolved**: 2026-11-04 (Jira ticket closed as Done); fix committed on 2026-06-09 by Sara Colombo (commit 74acd34)
- **Symptom**: on the Pazienti page (`/pazienti`), when the operator moved to page 2 with "Successiva ›" and then ran a new search with RICERCA, the pager showed "Pagina 2" for a result that had only one page. The new search requested the previous page instead of the first one. Ticket label: COLLAUDO.
- **Search terms**: `Pagina 2`, `RICERCA`, `Successiva`, `Precedente`, `/pazienti`, `Pazienti`, `Cognome o codice fiscale`, `paging restarts`, `wrong page after search`, `pager shows page 2 with one page`, `patient search paging`, `ricerca paziente pagina sbagliata`, `paginazione errata dopo ricerca`
- **Root cause**: the search form submitted `search(result()?.page ?? 0)`, so a new search reused the page index of the previous result instead of starting from page 0. (**confirmed**: commit 74acd34 message, "RICERCA reused the page of the previous search", and Sara Colombo's comment on the ticket, 2026-11-04)
- **Fix**: commit 74acd34, `frontend/src/app/features/patients/patient-search.component.ts`: the form's `(ngSubmit)` now calls `search(0)`, so every new search starts from the first page. The pager buttons still call `search(r.page - 1)` / `search(r.page + 1)` to move within the current result.
- **How to verify**: open `/pazienti`, search with a term that returns more than five patients, click "Successiva ›" to reach "Pagina 2", then search for a term that returns at most five patients and press RICERCA: the pager must show "Pagina 1" and "Precedente" must be disabled. No automated test was added with the fix. (**assumed**: steps derived from the ticket description and the component code)
- **Test**: none: the fix added or changed no test
- **Prevent recurrence**: none was mentioned in the ticket or the commit. Keep new searches (`ngSubmit`) separate from paging calls in this component.
- **Related**: none.
