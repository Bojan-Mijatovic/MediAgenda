# Knowledge base

Resolved tickets of this project by component: what users saw, the root cause, the fix and how to verify it. Read the component's file before working on a ticket that touches it, because the same problem may have happened before.

## Components

| Component | Code |
|---|---|
| [Agenda search](agenda-search.md) | `frontend/src/app/features/agenda/`, `frontend/src/app/shared/components/`, `frontend/src/app/shared/services/structure`, `backend/src/main/java/com/mediagenda/structure/`, `backend/src/main/java/com/mediagenda/resource/`, `backend/src/main/java/com/mediagenda/timeslot/` |
| [Fasce orarie](fasce-orarie.md) | `frontend/src/app/features/timeslots/`, `backend/src/main/java/com/mediagenda/timeslot/TimeSlotAdmin`, `backend/src/main/java/com/mediagenda/timeslot/TimeSlotCreate` |
| [Pazienti](pazienti.md) | `frontend/src/app/features/patients/`, `backend/src/main/java/com/mediagenda/patient/` |
| [Prenotazioni](prenotazioni.md) | `frontend/src/app/features/booking/`, `backend/src/main/java/com/mediagenda/booking/`, `backend/src/main/java/com/mediagenda/timeslot/Availab` |
| [Report](report.md) | `frontend/src/app/features/reports/`, `backend/src/main/java/com/mediagenda/report/` |
| [Shared (forms, dates, layout)](shared-forms-dates-layout.md) | `frontend/src/app/shared/`, `frontend/src/app/core/`, `frontend/src/styles.scss`, `backend/src/main/java/com/mediagenda/common/` |

## Documented tickets

| Ticket | Title | Component | Resolved |
|---|---|---|---|
| DEM-33 | Pazienti background had to change from dark blue to dark red | [Shared (forms, dates, layout)](shared-forms-dates-layout.md#dem-33-pazienti-background-had-to-change-from-dark-blue-to-dark-red) | 2026-11-06 |
| DEM-32 | Pazienti page had no dark blue background | [Pazienti](pazienti.md#dem-32-pazienti-page-had-no-dark-blue-background) | 2026-11-06 |
| DEM-29 | Monthly report counts cancelled bookings | [Report](report.md#dem-29-monthly-report-counts-cancelled-bookings) | 2026-11-06 |
| DEM-28 | Annulla prenotazione accepts "Altro" without a note | [Prenotazioni](prenotazioni.md#dem-28-annulla-prenotazione-accepts-altro-without-a-note) | 2026-09-18 |
| DEM-27 | A cancelled booking can be cancelled again | [Prenotazioni](prenotazioni.md#dem-27-a-cancelled-booking-can-be-cancelled-again) | 2026-11-06 |
| DEM-26 | A time slot valid for a single day cannot be saved | [Fasce orarie](fasce-orarie.md#dem-26-a-time-slot-valid-for-a-single-day-cannot-be-saved) | 2026-11-06 |
| DEM-25 | Changing the Struttura keeps the old Erogatore selected | [Prenotazioni](prenotazioni.md#dem-25-changing-the-struttura-keeps-the-old-erogatore-selected) | 2026-07-01 |
| DEM-24 | Nuova prenotazione keeps offering the time just booked | [Prenotazioni](prenotazioni.md#dem-24-nuova-prenotazione-keeps-offering-the-time-just-booked) | 2026-06-24 |
| DEM-23 | Saving a patient without changing the fiscal code fails with 409 | [Pazienti](pazienti.md#dem-23-saving-a-patient-without-changing-the-fiscal-code-fails-with-409) | 2026-11-06 |
| DEM-22 | Struttura autocomplete ignores lower-case names | [Agenda search](agenda-search.md#dem-22-struttura-autocomplete-ignores-lower-case-names) | 2026-11-06 |
| DEM-21 | Risorse list shows the code instead of the description | [Agenda search](agenda-search.md#dem-21-risorse-list-shows-the-code-instead-of-the-description) | 2026-11-06 |
| DEM-5 | PULISCI does not clear the Struttura selection | [Agenda search](agenda-search.md#dem-5-pulisci-does-not-clear-the-struttura-selection) | 2026-11-04 |
| DEM-4 | Resources endpoint returns inactive erogatori | [Agenda search](agenda-search.md#dem-4-resources-endpoint-returns-inactive-erogatori) | 2026-11-04 |
| DEM-3 | Pazienti paging indicator wrong after a new search | [Pazienti](pazienti.md#dem-3-pazienti-paging-indicator-wrong-after-a-new-search) | 2026-11-04 |
