# frontend/src/app/features/booking

The Prenotazioni pages. `/prenotazioni` lists bookings with a status filter and the "Annulla prenotazione" dialog. `/prenotazioni/nuova` is the "Nuova prenotazione" form: the operator picks a patient, a Struttura, an Erogatore and a day, chooses one of the free times loaded from the backend availability API, adds the prescription data and confirms with CONFERMA PRENOTAZIONE. `BookingApiService` is the HTTP client for bookings and free times.

**Key files**:
- `frontend/src/app/features/booking/booking-form.component.ts`: the "Nuova prenotazione" form. It loads free times when the Erogatore or day changes, and `confirm()` creates the booking and handles a 409 ("L'orario scelto è appena stato prenotato").
- `frontend/src/app/features/booking/booking-api.service.ts`: client for bookings and free times (`AvailableTime`, `Booking`, priorities).
- `frontend/src/app/features/booking/booking-list.component.ts`: the `/prenotazioni` bookings list and status filter.
- `frontend/src/app/features/booking/booking-cancel-dialog.component.ts`: the "Annulla prenotazione" dialog, which asks for a reason.

**People who know it**: Marta Ricci (bookings list 51429de; DEM-15 5ceba99, DEM-24 00f1682, DEM-25 a8939f4, DEM-17 b577035, DEM-28 546652e)

## Known issues

### DEM-25: Changing the Struttura keeps the old Erogatore selected
- **Type**: bug
- **Resolved**: fix committed 2026-07-01 by Marta Ricci (a8939f4); Jira ticket closed 2026-11-06
- **Symptom**: On `/prenotazioni/nuova` ("Nuova prenotazione"), the operator picked Struttura A and Erogatore X, then changed the Struttura to B. The Erogatore list showed the providers of B, but the free times ("Orario") were still those of X, and CONFERMA PRENOTAZIONE booked on X, a provider of the previous structure. The old provider stayed selected while hidden from the list. The ticket was found in testing (label COLLAUDO).
- **Search terms**: `Nuova prenotazione`, `/prenotazioni/nuova`, `Struttura`, `Erogatore`, `Orario`, `orari liberi`, `CONFERMA PRENOTAZIONE`, `Seleziona…`, `wrong provider booked`, `free times of the previous provider`, `provider stays selected after changing structure`, `erogatore della struttura precedente resta selezionato`, `prenotazione sull'erogatore sbagliato`, `cambio struttura`
- **Root cause**: `onStructure()` in `booking-form.component.ts` loaded the resources of the new structure but did not reset the `resourceCode` form control. The old provider code stayed in the form (no matching `<option>`, so it was hidden), and the free-times stream, which only reloads when `resourceCode` or `date` changes, kept the old provider's times. `confirm()` then booked on that provider. (**confirmed**: commit a8939f4 and the resolver's comment on the ticket by Marta Ricci: "onStructure() did not reset resourceCode")
- **Fix**: Commit a8939f4 adds `this.form.controls.resourceCode.setValue('')` at the start of `onStructure()`, so changing the Struttura clears the Erogatore. This also triggers the free-times reload, which returns an empty list and shows "Scegli erogatore e giorno per vedere gli orari liberi." until a new provider is chosen. File: `frontend/src/app/features/booking/booking-form.component.ts`. The Fasce orarie form (`frontend/src/app/features/timeslots/timeslot-form.component.ts`, `onStructure()`) already reset `resourceCode` this way.
- **How to verify**: Open `/prenotazioni/nuova`, pick Struttura A, an Erogatore and a day so free times appear. Change the Struttura to B: the Erogatore goes back to "Seleziona…", the Orario area shows "Scegli erogatore e giorno per vedere gli orari liberi.", and CONFERMA PRENOTAZIONE cannot book until a provider of B is chosen.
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
- **Prevent recurrence**: None is mentioned in the ticket or the commit. **Assumed**: a browser test for "book, then the time disappears" would catch a regression. Note that the filter compares by object reference (`t !== v.time`), so it relies on the selected time being the same object as the one in `times`.
- **Related**: DEM-15 (introduced the Nuova prenotazione form and the free times; linked as "relates to")
