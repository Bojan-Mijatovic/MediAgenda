# backend/src/main/java/com/mediagenda/booking

The backend for bookings ("prenotazioni") behind the Prenotazioni pages. `BookingController` serves `/api/bookings`: listing bookings (optionally filtered by status), creating a booking on a free time of a time slot, and `POST /api/bookings/{id}/cancel` with a reason, which moves a booking from `CONFERMATA` to `ANNULLATA` and frees the time again. `BookingService` holds the rules (a time that is already booked is rejected with `ConflictException`, which `common/GlobalExceptionHandler` turns into HTTP 409), and the `Booking` entity holds the status, the cancel reason and the cancel time.

**Key files**:
- `backend/src/main/java/com/mediagenda/booking/BookingController.java`: the REST endpoints under `/api/bookings`, including `POST /{id}/cancel`.
- `backend/src/main/java/com/mediagenda/booking/BookingService.java`: list, create (booking id `PR-<year>-<nnnnn>`, duplicate-time check) and cancel.
- `backend/src/main/java/com/mediagenda/booking/Booking.java`: the JPA entity, the statuses `CONFERMATA` / `ANNULLATA` / `COMPLETATA` and the `cancel(reason)` state change.
- `backend/src/main/java/com/mediagenda/booking/BookingRepository.java`, `BookingRequest.java`, `CancelRequest.java`, `BookingView.java`: repository, request bodies and the view returned to the frontend.
- `backend/src/test/java/com/mediagenda/booking/BookingServiceTest.java`: service tests for create, cancel and list filtering.

**People who know it**: Luca Bianchi (commits 279732a, 828d123, 2af6918, 379e9f7, 73c40e7; DEM-15, DEM-17, DEM-19, DEM-27)

## Known issues

### DEM-27: A cancelled booking can be cancelled again
- **Type**: bug
- **Resolved**: 2026-11-06 (Jira ticket closed as Done); fix committed on 2026-09-16 by Luca Bianchi (commit 379e9f7)
- **Symptom**: calling `POST /api/bookings/{id}/cancel` twice on the same booking, for example a double click on CONFERMA ANNULLAMENTO in the "Annulla prenotazione" dialog on a slow network, succeeded both times. The second call replaced the reason (`cancelReason`) and the time (`cancelledAt`) of the first cancellation. Label COLLAUDO.
- **Search terms**: `only a CONFERMATA booking can be cancelled`, `409`, `CONFLICT`, `ANNULLATA`, `CONFERMA ANNULLAMENTO`, `Annulla prenotazione`, `Annulla`, `/prenotazioni`, `POST /api/bookings/{id}/cancel`, `cancel booking twice`, `double click cancel`, `cancel reason overwritten`, `cancelled booking cancelled again`, `prenotazione annullata due volte`, `motivo annullamento sovrascritto`, `doppio click annulla prenotazione`
- **Root cause**: `Booking.cancel(reason)`, introduced with DEM-17, set the status to `ANNULLATA` and overwrote `cancelReason` and `cancelledAt` without checking the current status, so a booking that was already cancelled (or in any other status) could be cancelled again. (**confirmed**: commit 379e9f7 message and Luca Bianchi's comment on the ticket, 2026-11-06)
- **Fix**: commit 379e9f7, `backend/src/main/java/com/mediagenda/booking/Booking.java`: `cancel` now throws `ConflictException("status: only a CONFERMATA booking can be cancelled (<id> is <status>)")` when the status is not `CONFERMATA`, so the API answers HTTP 409 and the first reason and time are kept. Test `BookingServiceTest.cancelsAConfirmedBookingOnlyOnce` (`backend/src/test/java/com/mediagenda/booking/BookingServiceTest.java`) now checks that a second cancel throws `ConflictException`.
- **How to verify**: run the backend tests (`BookingServiceTest.cancelsAConfirmedBookingOnlyOnce`). Manually: cancel a CONFERMATA booking from `/prenotazioni`, then call `POST /api/bookings/{id}/cancel` again for the same id and check that it returns 409 and that the booking still shows the first reason. (**assumed**: manual steps derived from the ticket description and the code; on the list page the 409 message is expected to appear in the error box through `apiErrors`, not verified)
- **Prevent recurrence**: none was mentioned in the ticket or the commit. The frontend dialog was not changed, so a double click still sends two requests; the second is now rejected by the backend. (**assumed**: from reading the commit, which touches only the backend)
- **Related**: DEM-17 (cancel a booking with a reason, commits 2af6918 and b577035, which introduced `Booking.cancel` and the cancel dialog). The dialog and the bookings list are documented in [frontend/src/app/features/booking](frontend-src-app-features-booking.md).
