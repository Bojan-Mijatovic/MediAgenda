# frontend/src/app/features/booking

The Angular feature behind the **Prenotazioni** (bookings) pages. `BookingListComponent` (route `/prenotazioni`) lists bookings with a status filter (Tutte, Confermate, Annullate, Completate) and lets the operator cancel a confirmed booking through `BookingCancelDialogComponent`. `BookingFormComponent` (route `/prenotazioni/nuova`) is the "Nuova prenotazione" form. `BookingApiService` wraps the backend `/api/bookings` endpoints (list, create, cancel) and `/api/agenda/availability`.

**Key files**:
- `frontend/src/app/features/booking/booking-list.component.ts`: the `/prenotazioni` page (status filter, bookings table, cancel action). Since DEM-40 it also toggles the `page-prenotazioni` body class.
- `frontend/src/app/features/booking/booking-form.component.ts`: the new booking form (`/prenotazioni/nuova`).
- `frontend/src/app/features/booking/booking-cancel-dialog.component.ts`: the "Annulla prenotazione" dialog (reason, with a required note for "Altro").
- `frontend/src/app/features/booking/booking-api.service.ts`: the HTTP client for `/api/bookings` and `/api/agenda/availability`, and the `Booking` model.

**People who know it**: Marta Ricci (bookings list 51429de; DEM-15, DEM-17, DEM-24, DEM-25, DEM-28), Ticket Intelligence Agent (DEM-40 fix f86041e, PR #24)

## Known issues

### DEM-40: Prenotazioni page had no dark red background
- **Resolved**: 2026-11-06 by Bojan Mijatović (ticket closed as Done). The fix commits were written by the Ticket Intelligence Agent in PR https://github.com/Bojan-Mijatovic/MediAgenda/pull/24, merged into `main` as squash commit f898df2 (ticket comment, 2026-11-06).
- **Symptom**: this was a change request (Task), not a defect. The ticket asked for a dark red background on `http://localhost:4200/prenotazioni`. The page showed the same light grey body background as most other routes. The regression test reported `body background on /prenotazioni is rgb(244, 246, 248), expected a dark red`.
- **Root cause**: `BookingListComponent` set no page-specific background, so `/prenotazioni` used the global body background `--bg: #f4f6f8` from `frontend/src/styles.scss`. Only Pazienti (DEM-32/DEM-33) and Agenda (DEM-39) had their own backgrounds. (**confirmed**: commit f86041e message and the AI analysis comments on the ticket, 2026-11-06)
- **Fix** (commit f86041e, merged in f898df2):
  - `frontend/src/styles.scss`: new token `--bookings-bg: #5a0f14` and the rule `body.page-prenotazioni { background: var(--bookings-bg); }`.
  - `booking-list.component.ts`: injects `DOCUMENT`, implements `OnInit`/`OnDestroy`, adds the `page-prenotazioni` class to `<body>` in `ngOnInit` and removes it in `ngOnDestroy`. This is the same pattern as `PatientSearchComponent` (Pazienti) and `SearchMaskComponent` (Agenda), so other routes keep their own colours.
  - `#5a0f14` is the same dark red as Pazienti (`--patients-bg`, DEM-33). The ticket only says "red dark color", so the shade is a chosen value, not one the reporter gave (**confirmed**: ticket description and the AI analysis comment proposing to reuse #5a0f14). If a different red is wanted, change only the `--bookings-bg` token.
  - Only the list page changed. `/prenotazioni/nuova` (`BookingFormComponent`) keeps the default background (**confirmed**: commit f86041e message). Whether the reporter wanted the form page red too was an open question in the ticket analysis and was not answered in the ticket.
  - Regression test `e2e/tests/DEM-40.spec.ts` (commit b24e99e).
- **How to verify**: run the Playwright test `e2e/tests/DEM-40.spec.ts`. It opens `/prenotazioni`, checks that the body background is clearly dark red, navigates to Agenda through the side menu and checks that Agenda keeps its blue (DEM-39), then goes back to Prenotazioni and checks the dark red again. It failed before the fix. After the fix all 12 browser tests passed on the second run; the first run had one timeout in `DEM-32.spec.ts`, which the commit says looks like a slow first run. The commit message says `ng build` was not run by the author, while the verification table in the ticket comment reports the frontend build as passed. Manual check: open `/prenotazioni` and confirm the dark red background with readable white cards, then open `/prenotazioni/nuova` and Agenda and confirm they keep their own colours.
- **Prevent recurrence**: none was mentioned in the ticket. Pazienti and Prenotazioni now use two separate tokens with the same value (`--patients-bg` and `--bookings-bg`), so changing one does not change the other (**assumed**: inferred from the diff, not stated in the ticket). Asking the reporter for the exact hex value up front would avoid a follow-up like DEM-33 (**assumed**: inferred from the ticket history).
- **Related**: DEM-32 and DEM-33 (Pazienti background, same pattern and same `#5a0f14` shade), DEM-39 (Agenda blue background, d794bc8, also not yet documented here). See also [frontend/src](frontend-src.md) and [e2e](e2e.md).
