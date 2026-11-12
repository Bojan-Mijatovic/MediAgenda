# backend/src/main/java/com/mediagenda/patient

The backend patient registry ("anagrafica paziente") behind the Pazienti pages. `PatientController` serves `/api/patients`: `GET /api/patients?q=&page=&size=` searches by last name or fiscal code with paging, `GET /api/patients/{id}` reads one patient, `POST /api/patients` creates one and `PUT /api/patients/{id}` updates one. `PatientService` enforces one patient per fiscal code (case-insensitive) on create and update and throws `ConflictException`, which `common/GlobalExceptionHandler` turns into HTTP 409.

**Key files**:
- `backend/src/main/java/com/mediagenda/patient/PatientController.java`: the REST endpoints under `/api/patients`.
- `backend/src/main/java/com/mediagenda/patient/PatientService.java`: get, create and update, including the duplicate fiscal code check.
- `backend/src/main/java/com/mediagenda/patient/PatientRepository.java`: Spring Data queries (`findByLastNameContainingIgnoreCaseOrFiscalCodeContainingIgnoreCase`, `findByFiscalCodeIgnoreCase`).
- `backend/src/main/java/com/mediagenda/patient/PatientRequest.java` and `Patient.java`: the request body and the JPA entity.
- `backend/src/test/java/com/mediagenda/patient/PatientServiceTest.java`: service tests for the create and update rules.

**People who know it**: Davide Greco (commits 7792d02, 63292ae, b43ed54; DEM-14, DEM-23), Sara Colombo (frontend form for DEM-14, commit c70cf29)

## Known issues

### DEM-23: Saving a patient without changing the fiscal code fails with 409
- **Type**: bug
- **Resolved**: 2026-11-06 (Jira ticket closed as Done); fix committed on 2026-05-05 by Davide Greco (commit b43ed54)
- **Symptom**: on the patient edit form (Anagrafica paziente, `/pazienti/:id`, opened with "Modifica"), changing only a contact field such as the phone number and pressing SALVA failed. `PUT /api/patients/{id}` returned HTTP 409 with `fiscalCode: already registered for patient 12`, where 12 was the id of the patient being edited. Ticket priority High, label COLLAUDO.
- **Search terms**: `already registered for patient`, `fiscalCode: already registered`, `409`, `Conflict`, `Codice fiscale già presente in anagrafica.`, `SALVA`, `Modifica`, `Anagrafica paziente`, `/pazienti/:id`, `PUT /api/patients`, `cannot save patient`, `edit patient fails`, `duplicate fiscal code on update`, `patient conflicts with itself`, `impossibile salvare paziente`, `modifica paziente errore codice fiscale`, `codice fiscale già registrato`
- **Root cause**: `PatientService.update` looked up the request's fiscal code with `findByFiscalCodeIgnoreCase` and threw `ConflictException` for any match, without excluding the patient being updated. When the fiscal code was unchanged, the lookup found the same record, so every update that kept the fiscal code was rejected as a duplicate of itself. (**confirmed**: commit b43ed54 message and Davide Greco's comment on the ticket, 2026-11-06)
- **Fix**: commit b43ed54, `backend/src/main/java/com/mediagenda/patient/PatientService.java`: the duplicate check in `update` now has `.filter(other -> !other.getId().equals(id))`, so only a *different* patient with the same fiscal code causes a 409. `create` is unchanged and still rejects any existing fiscal code. Test `PatientServiceTest.updatesContactsAndKeepsTheId` (`backend/src/test/java/com/mediagenda/patient/PatientServiceTest.java`) updates a patient while keeping its fiscal code and checks that the id is kept and the new values are saved.
- **How to verify**: run the backend tests (`PatientServiceTest`, including `updatesContactsAndKeepsTheId` and the existing duplicate-on-create test). Manually: open an existing patient from `/pazienti` with Modifica, change only the phone number, press SALVA, and check that it saves without an error. Then change the fiscal code to one of another patient and check that the 409 still appears. (**assumed**: manual steps derived from the ticket description and the code)
- **Prevent recurrence**: none was mentioned in the ticket or the commit. Any uniqueness check on update should exclude the record being updated. (**assumed**: general lesson drawn from the fix)
- **Related**: DEM-14 (patient registry form and API, commits 63292ae and c70cf29, which introduced the update endpoint and the check). On the frontend side, `patient-form.component.ts` maps any 409 to "Codice fiscale già presente in anagrafica."; see [frontend/src/app/features/patients](frontend-src-app-features-patients.md).
