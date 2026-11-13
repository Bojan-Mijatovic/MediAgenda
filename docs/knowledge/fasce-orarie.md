# Fasce orarie

**Code**: `frontend/src/app/features/timeslots/`, `backend/src/main/java/com/mediagenda/timeslot/TimeSlotAdmin`, `backend/src/main/java/com/mediagenda/timeslot/TimeSlotCreate`

The "Fasce orarie" page (`/fasce-orarie`, added by DEM-16) with the "Nuova fascia oraria" form. The operator picks a Struttura and an Erogatore, an agenda name, one or more weekdays, a time range (Dalle / Alle), a validity period (Valida dal / Valida al) and a priority; SALVA FASCE posts one request and the backend creates one recurring slot per selected weekday. Cross-field checks are group validators built with the shared `orderedRange` helper (`frontend/src/app/shared/validators/form-validators.ts`).

**Key files**:
- `frontend/src/app/features/timeslots/timeslot-form.component.ts`: the form, its validators (`orderedRange` for times and dates), preview and `save()`.
- `frontend/src/app/features/timeslots/timeslot-api.service.ts`: HTTP client for creating time slots.

**People who know it**: Sara Colombo (DEM-16 62ea9d9; DEM-26 d587d19)

## Known issues

### DEM-26: A time slot valid for a single day cannot be saved
- **Type**: bug
- **Resolved**: 2026-11-06 by Sara Colombo (fix commit d587d19, 2026-08-06)
- **Symptom**: On "Nuova fascia oraria", setting Valida dal and Valida al to the same date (e.g. 12/09/2026, an extra Saturday) showed "La data di fine non può precedere l'inizio." and SALVA FASCE did nothing: no request was sent.
- **Search terms**: `La data di fine non può precedere l'inizio`, `Fasce orarie`, `Nuova fascia oraria`, `/fasce-orarie`, `Valida dal`, `Valida al`, `SALVA FASCE`, `endDateBeforeFrom`, `orderedRange`, fascia di un solo giorno, sabato straordinario, periodo non valido, single-day time slot cannot be saved, same start and end date rejected, save button does nothing
- **Root cause**: The form's date range validator was `orderedRange('startDate', 'endDate')`, which requires the end date to be strictly after the start date, so an equal start and end date set the `endDateBeforeFrom` error and `save()` returned early because the form was invalid. The backend (`TimeSlotAdminService`) only rejects an end date *before* the start date, so the frontend was stricter than the API. (**confirmed**: comment by Sara Colombo on DEM-26 and commit d587d19)
- **Fix**: Commit d587d19 changed the group validator in `timeslot-form.component.ts` to `orderedRange('startDate', 'endDate', true)` (`allowEqual`), matching the backend rule "end date not before start date". The time range (`startTime` / `endTime`) still requires the end to be strictly after the start.
- **How to verify**: Open `/fasce-orarie`, fill the form with Valida dal = Valida al (e.g. a Saturday), select that weekday and press SALVA FASCE: no date error is shown and the slot is created. An end date before the start date must still show the error.
- **Test**: none: the fix added or changed no test
- **Prevent recurrence**: None mentioned in the ticket or commit. Assumed: when using `orderedRange` for dates, decide explicitly whether equal values are allowed and keep it in line with the backend check.
- **Related**: DEM-16 (the feature that introduced the form)
