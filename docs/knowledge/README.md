# Knowledge base

Resolved tickets for this project, recorded by component: what users saw, the root cause, the fix and how to verify it. There is one file per component. Read the component's file before working on a ticket that touches it, because the same problem may have happened before.

## Components

| Component | Description |
|---|---|
| [frontend/src/app/features/patients](frontend-src-app-features-patients.md) | Pazienti pages: patient search, patient form, `/api/patients` client |
| [frontend/src](frontend-src.md) | Angular source root: global styles and design tokens, routes, app shell |
| [e2e](e2e.md) | Playwright browser tests with a mocked backend API |
| [backend/src/main/java/com/mediagenda/resource](backend-src-main-java-com-mediagenda-resource.md) | Agenda resources (providers / "erogatori"): `GET /api/resources` for the "Risorse" list |
| [frontend/src/app/features/agenda](frontend-src-app-features-agenda.md) | Agenda search mask (`/agenda`): structure selection, Risorse list, time slot table, CERCA / PULISCI |
| [frontend/src/app/shared/components/structure-autocomplete](frontend-src-app-shared-components-structure-autocomplete.md) | Shared "Struttura" autocomplete field |
| [backend/src/main/java/com/mediagenda/structure](backend-src-main-java-com-mediagenda-structure.md) | Structures ("Strutture"): `GET /api/structures?q=` search by code or name for the "Struttura" autocomplete |
| [backend/src/main/java/com/mediagenda/patient](backend-src-main-java-com-mediagenda-patient.md) | Patient registry API (`/api/patients`): search, get, create and update, one patient per fiscal code |
| [frontend/src/app/features/booking](frontend-src-app-features-booking.md) | Prenotazioni pages: bookings list (`/prenotazioni`), "Nuova prenotazione" form with free times (`/prenotazioni/nuova`), cancel dialog |
| [frontend/src/app/features/timeslots](frontend-src-app-features-timeslots.md) | Fasce orarie page (`/fasce-orarie`): "Nuova fascia oraria" form for recurring provider time slots |
| [backend/src/main/java/com/mediagenda/booking](backend-src-main-java-com-mediagenda-booking.md) | Bookings API (`/api/bookings`): list, create on a free time, cancel with a reason |
| [backend/src/main/java/com/mediagenda/report](backend-src-main-java-com-mediagenda-report.md) | Reports API (`/api/reports/monthly-bookings`): bookings per month and structure for the Report page (`/report`) |

## Documented tickets

| Ticket | Title | Component | Date |
|---|---|---|---|
| DEM-29 | Monthly report counts cancelled bookings | [backend/src/main/java/com/mediagenda/report](backend-src-main-java-com-mediagenda-report.md) | 2026-11-06 |
| DEM-28 | Annulla prenotazione accepts "Altro" without a note | [frontend/src/app/features/booking](frontend-src-app-features-booking.md) | 2026-11-06 |
| DEM-27 | A cancelled booking can be cancelled again | [backend/src/main/java/com/mediagenda/booking](backend-src-main-java-com-mediagenda-booking.md) | 2026-11-06 |
| DEM-26 | A time slot valid for a single day cannot be saved | [frontend/src/app/features/timeslots](frontend-src-app-features-timeslots.md) | 2026-11-06 |
| DEM-25 | Changing the Struttura keeps the old Erogatore selected | [frontend/src/app/features/booking](frontend-src-app-features-booking.md) | 2026-11-06 |
| DEM-24 | Nuova prenotazione keeps offering the time just booked | [frontend/src/app/features/booking](frontend-src-app-features-booking.md) | 2026-11-06 |
| DEM-23 | Saving a patient without changing the fiscal code fails with 409 | [backend/src/main/java/com/mediagenda/patient](backend-src-main-java-com-mediagenda-patient.md) | 2026-11-06 |
| DEM-22 | Struttura autocomplete ignores lower-case names | [backend/src/main/java/com/mediagenda/structure](backend-src-main-java-com-mediagenda-structure.md) | 2026-11-06 |
| DEM-21 | Risorse list shows the code instead of the description | [frontend/src/app/features/agenda](frontend-src-app-features-agenda.md) | 2026-11-06 |
| DEM-33 | Pazienti background had to change from dark blue to dark red | [frontend/src](frontend-src.md) | 2026-11-06 |
| DEM-32 | Pazienti page had no dark blue background | [frontend/src/app/features/patients](frontend-src-app-features-patients.md) | 2026-11-06 |
| DEM-5 | PULISCI does not clear the Struttura selection | [frontend/src/app/features/agenda](frontend-src-app-features-agenda.md) | 2026-11-04 |
| DEM-4 | Resources endpoint returns inactive erogatori | [backend/src/main/java/com/mediagenda/resource](backend-src-main-java-com-mediagenda-resource.md) | 2026-11-04 |
| DEM-3 | Pazienti paging indicator wrong after a new search | [frontend/src/app/features/patients](frontend-src-app-features-patients.md) | 2026-11-04 |
