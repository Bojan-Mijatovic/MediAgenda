# Prenotazioni

**Code**: `frontend/src/app/features/booking/`, `backend/src/main/java/com/mediagenda/booking/`, `backend/src/main/java/com/mediagenda/timeslot/Availab`

The backend for bookings ("prenotazioni") behind the Prenotazioni pages. `BookingController` serves `/api/bookings`: listing bookings (optionally filtered by status), creating a booking on a free time of a time slot, and `POST /api/bookings/{id}/cancel` with a reason, which moves a booking from `CONFERMATA` to `ANNULLATA` and frees the time again. `BookingService` holds the rules (a time that is already booked is rejected with `ConflictException`, which `common/GlobalExceptionHandler` turns into HTTP 409), and the `Booking` entity holds the status, the cancel reason and the cancel time.

The Prenotazioni pages. `/prenotazioni` lists bookings with a status filter and the "Annulla prenotazione" dialog. `/prenotazioni/nuova` is the "Nuova prenotazione" form: the operator picks a patient, a Struttura, an Erogatore and a day, chooses one of the free times loaded from the backend availability API, adds the prescription data and confirms with CONFERMA PRENOTAZIONE. `BookingApiService` is the HTTP client for bookings and free times.

**Key files**:
- `backend/src/main/java/com/mediagenda/booking/BookingController.java`: the REST endpoints under `/api/bookings`, including `POST /{id}/cancel`.
- `backend/src/main/java/com/mediagenda/booking/BookingService.java`: list, create (booking id `PR-<year>-<nnnnn>`, duplicate-time check) and cancel.
- `backend/src/main/java/com/mediagenda/booking/Booking.java`: the JPA entity, the statuses `CONFERMATA` / `ANNULLATA` / `COMPLETATA` and the `cancel(reason)` state change.
- `backend/src/main/java/com/mediagenda/booking/BookingRepository.java`, `BookingRequest.java`, `CancelRequest.java`, `BookingView.java`: repository, request bodies and the view returned to the frontend.
- `backend/src/test/java/com/mediagenda/booking/BookingServiceTest.java`: service tests for create, cancel and list filtering.
- `frontend/src/app/features/booking/booking-form.component.ts`: the "Nuova prenotazione" form. It loads free times when the Erogatore or day changes, and `confirm()` creates the booking and handles a 409 ("L'orario scelto è appena stato prenotato").
- `frontend/src/app/features/booking/booking-api.service.ts`: client for bookings and free times (`AvailableTime`, `Booking`, priorities).
- `frontend/src/app/features/booking/booking-list.component.ts`: the `/prenotazioni` bookings list and status filter.
- `frontend/src/app/features/booking/booking-cancel-dialog.component.ts`: the "Annulla prenotazione" dialog, which asks for a reason.

**People who know it**: Luca Bianchi (commits 279732a, 828d123, 2af6918, 379e9f7, 73c40e7; DEM-15, DEM-17, DEM-19, DEM-27), Marta Ricci (bookings list 51429de; DEM-15 5ceba99, DEM-24 00f1682, DEM-25 a8939f4, DEM-17 b577035, DEM-28 546652e)

## Known issues

### DEM-28: Annulla prenotazione accepts "Altro" without a note
- **Type**: bug
- **Resolved**: fix committed 2026-09-18 by Marta Ricci (546652e); Jira ticket closed 2026-11-06
- **Symptom**: On `/prenotazioni`, in the "Annulla prenotazione" dialog, the operator chose Motivo "Altro" and left "Specificare" empty. CONFERMA ANNULLAMENTO was still enabled, and the booking was cancelled with the reason saved as "Altro: " (no explanation). DEM-17 requires a note for "Altro". The ticket was found in testing (label COLLAUDO).
- **Search terms**: `Annulla prenotazione`, `CONFERMA ANNULLAMENTO`, `Motivo`, `Altro`, `Specificare`, `Altro: `, `/prenotazioni`, `cancel booking without note`, `cancel reason Other with empty note`, `empty cancellation reason`, `annullamento senza motivazione`, `motivo Altro senza nota`, `Specificare vuoto`
- **Root cause**: `valid()` in `booking-cancel-dialog.component.ts` only checked that a reason was chosen (`return !!reason`). It ignored the note, so "Altro" with an empty "Specificare" was valid, and `submit()` emitted `Altro: ` followed by the empty trimmed note. (**confirmed**: commit 546652e and Marta Ricci's comment on the ticket, 2026-11-06: "valid() … now requires the note for "Altro", as DEM-17 specifies")
- **Fix**: Commit 546652e changes `valid()` to `!!reason && (reason !== 'Altro' || note.trim().length > 0)`, so CONFERMA ANNULLAMENTO stays disabled (and `submit()` returns early) until "Specificare" has non-blank text when the Motivo is "Altro". File: `frontend/src/app/features/booking/booking-cancel-dialog.component.ts`. Only the frontend changed.
- **How to verify**: Open `/prenotazioni`, click Annulla on a CONFERMATA booking, choose Motivo "Altro": CONFERMA ANNULLAMENTO is disabled while "Specificare" is empty or contains only spaces, and becomes enabled once text is typed. The other reasons still enable the button without a note.
- **Test**: none: the fix added or changed no test
- **Prevent recurrence**: None is mentioned in the ticket or the commit. **Assumed**: the backend does not enforce the rule. `CancelRequest` only requires a non-blank `reason` (`@NotBlank`, max 200), and `BookingService.cancel` trims it, so a direct call to `POST /api/bookings/{id}/cancel` with `"Altro: "` is still accepted (stored as `Altro:`). A backend check and a browser test for the dialog would close this gap.
- **Related**: DEM-17 (cancel a booking with a reason, which specifies the note for "Altro"; linked as "relates to"). DEM-27 is another cancel bug, fixed in the backend: [Prenotazioni](prenotazioni.md#dem-27-a-cancelled-booking-can-be-cancelled-again).

### DEM-27: A cancelled booking can be cancelled again
- **Type**: bug
- **Resolved**: 2026-11-06 (Jira ticket closed as Done); fix committed on 2026-09-16 by Luca Bianchi (commit 379e9f7)
- **Symptom**: calling `POST /api/bookings/{id}/cancel` twice on the same booking, for example a double click on CONFERMA ANNULLAMENTO in the "Annulla prenotazione" dialog on a slow network, succeeded both times. The second call replaced the reason (`cancelReason`) and the time (`cancelledAt`) of the first cancellation. Label COLLAUDO.
- **Search terms**: `only a CONFERMATA booking can be cancelled`, `409`, `CONFLICT`, `ANNULLATA`, `CONFERMA ANNULLAMENTO`, `Annulla prenotazione`, `Annulla`, `/prenotazioni`, `POST /api/bookings/{id}/cancel`, `cancel booking twice`, `double click cancel`, `cancel reason overwritten`, `cancelled booking cancelled again`, `prenotazione annullata due volte`, `motivo annullamento sovrascritto`, `doppio click annulla prenotazione`
- **Root cause**: `Booking.cancel(reason)`, introduced with DEM-17, set the status to `ANNULLATA` and overwrote `cancelReason` and `cancelledAt` without checking the current status, so a booking that was already cancelled (or in any other status) could be cancelled again. (**confirmed**: commit 379e9f7 message and Luca Bianchi's comment on the ticket, 2026-11-06)
- **Fix**: commit 379e9f7, `backend/src/main/java/com/mediagenda/booking/Booking.java`: `cancel` now throws `ConflictException("status: only a CONFERMATA booking can be cancelled (<id> is <status>)")` when the status is not `CONFERMATA`, so the API answers HTTP 409 and the first reason and time are kept. Test `BookingServiceTest.cancelsAConfirmedBookingOnlyOnce` (`backend/src/test/java/com/mediagenda/booking/BookingServiceTest.java`) now checks that a second cancel throws `ConflictException`.
- **How to verify**: run the backend tests (`BookingServiceTest.cancelsAConfirmedBookingOnlyOnce`). Manually: cancel a CONFERMATA booking from `/prenotazioni`, then call `POST /api/bookings/{id}/cancel` again for the same id and check that it returns 409 and that the booking still shows the first reason. (**assumed**: manual steps derived from the ticket description and the code; on the list page the 409 message is expected to appear in the error box through `apiErrors`, not verified)
- **Test**: `backend/src/test/java/com/mediagenda/booking/BookingServiceTest.java`
- **Prevent recurrence**: none was mentioned in the ticket or the commit. The frontend dialog was not changed, so a double click still sends two requests; the second is now rejected by the backend. (**assumed**: from reading the commit, which touches only the backend)
- **Related**: DEM-17 (cancel a booking with a reason, commits 2af6918 and b577035, which introduced `Booking.cancel` and the cancel dialog). The dialog and the bookings list are documented in [Prenotazioni](prenotazioni.md).

### DEM-25: Changing the Struttura keeps the old Erogatore selected
- **Type**: bug
- **Resolved**: fix committed 2026-07-01 by Marta Ricci (a8939f4); Jira ticket closed 2026-11-06
- **Symptom**: On `/prenotazioni/nuova` ("Nuova prenotazione"), the operator picked Struttura A and Erogatore X, then changed the Struttura to B. The Erogatore list showed the providers of B, but the free times ("Orario") were still those of X, and CONFERMA PRENOTAZIONE booked on X, a provider of the previous structure. The old provider stayed selected while hidden from the list. The ticket was found in testing (label COLLAUDO).
- **Search terms**: `Nuova prenotazione`, `/prenotazioni/nuova`, `Struttura`, `Erogatore`, `Orario`, `orari liberi`, `CONFERMA PRENOTAZIONE`, `Seleziona…`, `wrong provider booked`, `free times of the previous provider`, `provider stays selected after changing structure`, `erogatore della struttura precedente resta selezionato`, `prenotazione sull'erogatore sbagliato`, `cambio struttura`
- **Root cause**: `onStructure()` in `booking-form.component.ts` loaded the resources of the new structure but did not reset the `resourceCode` form control. The old provider code stayed in the form (no matching `<option>`, so it was hidden), and the free-times stream, which only reloads when `resourceCode` or `date` changes, kept the old provider's times. `confirm()` then booked on that provider. (**confirmed**: commit a8939f4 and the resolver's comment on the ticket by Marta Ricci: "onStructure() did not reset resourceCode")
- **Fix**: Commit a8939f4 adds `this.form.controls.resourceCode.setValue('')` at the start of `onStructure()`, so changing the Struttura clears the Erogatore. This also triggers the free-times reload, which returns an empty list and shows "Scegli erogatore e giorno per vedere gli orari liberi." until a new provider is chosen. File: `frontend/src/app/features/booking/booking-form.component.ts`. The Fasce orarie form (`frontend/src/app/features/timeslots/timeslot-form.component.ts`, `onStructure()`) already reset `resourceCode` this way.
- **How to verify**: Open `/prenotazioni/nuova`, pick Struttura A, an Erogatore and a day so free times appear. Change the Struttura to B: the Erogatore goes back to "Seleziona…", the Orario area shows "Scegli erogatore e giorno per vedere gli orari liberi.", and CONFERMA PRENOTAZIONE cannot book until a provider of B is chosen.
- **Test**: none: the fix added or changed no test
- **Prevent recurrence**: None is mentioned in the ticket or the commit. **Assumed**: every form that pairs the Struttura autocomplete with an Erogatore select should reset the Erogatore in its structure handler; a browser test for "change structure, Erogatore is cleared" would catch a regression.
- **Related**: DEM-15 (introduced the Nuova prenotazione form; linked as "relates to"). DEM-24 is a different bug on the same form (stale free times after booking).

### DEM-24: Nuova prenotazione keeps offering the time just booked
- **Type**: bug
- **Resolved**: fix committed 2026-06-24 by Marta Ricci (00f1682); Jira ticket closed 2026-11-06
- **Symptom**: On `/prenotazioni/nuova`, after CONFERMA PRENOTAZIONE succeeded, the time that had just been booked was still shown among the free times ("Orario"). Choosing it again for the next patient failed with HTTP 409 and the error "L'orario scelto è appena stato prenotato: scegline un altro." under "Prenotazione non riuscita". The ticket was found in testing (label COLLAUDO).
- **Search terms**: `L'orario scelto è appena stato prenotato`, `Prenotazione non riuscita`, `already booked`, `409`, `Nuova prenotazione`, `/prenotazioni/nuova`, `CONFERMA PRENOTAZIONE`, `Orario`, `orari liberi`, `free times`, `booked time still shown`, `time slot still available after booking`, `orario già prenotato ancora visibile`, `double booking`
- **Root cause**: After a successful booking, `confirm()` in `booking-form.component.ts` only cleared the selected time. It did not update the `times` list, which is reloaded only when the Erogatore or the day changes, so the booked time stayed on screen. The backend still rejected a second booking of that time with 409 (`BookingService` throws "… is already booked"). (**confirmed**: commit 00f1682 and the resolver's comment on the ticket, by Marta Ricci)
- **Fix**: Commit 00f1682 adds `this.times.update((list) => list.filter((t) => t !== v.time))` to the success handler of `confirm()`, so the booked time is removed from the free times right after confirmation. File: `frontend/src/app/features/booking/booking-form.component.ts`.
- **How to verify**: Open `/prenotazioni/nuova`, pick a patient, Struttura, Erogatore and day, choose a free time and press CONFERMA PRENOTAZIONE. The success message appears and that time is no longer listed under "Orario", while the other free times stay. Reloading the day (by changing the date and changing it back) also leaves it out.
- **Test**: none: the fix added or changed no test
- **Prevent recurrence**: None is mentioned in the ticket or the commit. **Assumed**: a browser test for "book, then the time disappears" would catch a regression. Note that the filter compares by object reference (`t !== v.time`), so it relies on the selected time being the same object as the one in `times`.
- **Related**: DEM-15 (introduced the Nuova prenotazione form and the free times; linked as "relates to")
