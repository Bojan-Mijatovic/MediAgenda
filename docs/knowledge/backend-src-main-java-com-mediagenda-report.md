# backend/src/main/java/com/mediagenda/report

Reporting API for the "Report" page (`/report`, sidenav entry "Report"). `GET /api/reports/monthly-bookings` runs a plain SQL query through `JdbcTemplate` directly on the `bookings` and `time_slots` tables and returns the number of bookings per month (`yyyy-MM` of `appointment_at`) and per structure (`time_slots.structure_id`). The frontend page `frontend/src/app/features/reports/reports.component.ts` ("Report: prenotazioni per mese") shows the rows as a table with the columns Mese, Struttura and Prenotazioni.

**Key files**: `backend/src/main/java/com/mediagenda/report/ReportController.java` (REST controller with the monthly bookings SQL query and the `MonthlyBookings` record)
**People who know it**: Luca Bianchi (commits f484500, 2596e2d; DEM-29)

## Known issues

### DEM-29: Monthly report counts cancelled bookings
- **Type**: bug
- **Resolved**: 2026-11-06 (Jira ticket closed as Done); fix committed on 2026-11-02 by Luca Bianchi (commit 2596e2d)
- **Symptom**: the Report page (`/report`, "Report: prenotazioni per mese") also counted bookings with status `ANNULLATA`. For October and structure STR_SVILUPPO it showed 41 bookings, while the Prenotazioni list (`/prenotazioni`) had 38 confirmed bookings. Label COLLAUDO.
- **Search terms**: `Report`, `/report`, `Report: prenotazioni per mese`, `Prenotazioni`, `Mese`, `Struttura`, `GET /api/reports/monthly-bookings`, `monthly-bookings`, `ANNULLATA`, `CONFERMATA`, `monthly report wrong count`, `report includes cancelled bookings`, `report count does not match bookings list`, `report conta prenotazioni annullate`, `numero prenotazioni report sbagliato`, `report mensile non corrisponde`
- **Root cause**: the SQL query in `ReportController.monthlyBookings()` counted every row of `bookings` joined with `time_slots`, with no filter on `b.status`, so cancelled (`ANNULLATA`) bookings were counted too. This is the same kind of mistake that availability had before DEM-17. (**confirmed**: commit 2596e2d message and Luca Bianchi's comment on the ticket, 2026-11-06) The report endpoint was added in commit f484500 (2026-10-27), after DEM-17 had introduced the `ANNULLATA` status (commit 2af6918), and the query never filtered it. (**assumed**: from the git history of the file)
- **Fix**: commit 2596e2d, `backend/src/main/java/com/mediagenda/report/ReportController.java`: added `WHERE b.status <> 'ANNULLATA'` to the monthly bookings query. The frontend page was not changed.
- **How to verify**: cancel a booking from `/prenotazioni`, then open `/report` and check that the count for that month and structure went down by one. The count for a month and structure should match the number of non-cancelled bookings in the Prenotazioni list for that month and structure. (**assumed**: steps derived from the ticket description and the code; no automated test for the report was added in the commit)
- **Prevent recurrence**: every query on `bookings` has to decide explicitly what to do with cancelled (`ANNULLATA`) bookings (from Luca Bianchi's comment on the ticket). Other code that reads bookings: `BookingService` and `BookingRepository` (see [backend/src/main/java/com/mediagenda/booking](backend-src-main-java-com-mediagenda-booking.md)) and `backend/src/main/java/com/mediagenda/timeslot/AvailabilityService.java`.
- **Related**: DEM-17 (cancel a booking with a reason, commits 2af6918 and b577035; it made availability and the double-booking check ignore `ANNULLATA` bookings). DEM-27 (another gap in the handling of `ANNULLATA` after DEM-17), in [backend/src/main/java/com/mediagenda/booking](backend-src-main-java-com-mediagenda-booking.md#dem-27-a-cancelled-booking-can-be-cancelled-again).
