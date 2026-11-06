package com.mediagenda.regression;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assumptions.assumeFalse;

import com.mediagenda.booking.Booking;
import com.mediagenda.booking.BookingRepository;
import com.mediagenda.booking.BookingRequest;
import com.mediagenda.booking.BookingService;
import com.mediagenda.booking.BookingView;
import com.mediagenda.booking.CancelRequest;
import com.mediagenda.timeslot.AvailabilityService;
import com.mediagenda.timeslot.AvailableTime;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.TemporalAdjusters;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

/**
 * DEM-38: a time freed by cancelling a booking must be offered again in Nuova prenotazione.
 * DEM-19 replaced the per-time check (which ignored ANNULLATA bookings) with BookingRepository.findBookedTimes,
 * which has no status condition, so cancelled bookings still block their time.
 */
@SpringBootTest
@Transactional
class Dem38RegressionTest {

    /** AMBULATORIO DI CARDIOLOGIA (CA_CARDIOLOGIA), martedì 13:30-16:30 (V2 seed). */
    static final long CARDIOLOGY_TUESDAY = 143278L;
    static final String RESOURCE = "CA_CARDIOLOGIA";

    @Autowired
    AvailabilityService availability;
    @Autowired
    BookingService bookings;
    @Autowired
    BookingRepository bookingRepository;

    private static LocalDate nextTuesday() {
        return LocalDate.now().plusDays(1).with(TemporalAdjusters.nextOrSame(DayOfWeek.TUESDAY));
    }

    @Test
    @DisplayName("DEM-38: a cancelled appointment time is offered again in Nuova prenotazione")
    void cancelledAppointmentTimeIsOfferedAgain() {
        LocalDate day = nextTuesday();
        LocalDateTime at = day.atTime(14, 10);

        // Precondition: the time is free before anyone books it.
        assertThat(availability.forResource(RESOURCE, day))
                .as("precondition: %s is offered before booking", at)
                .extracting(AvailableTime::startAt).contains(at);

        // A confirmed booking takes the time (this part works today).
        BookingView b = bookings.create(new BookingRequest(7L, CARDIOLOGY_TUESDAY, at, "P", null, null));
        assertThat(availability.forResource(RESOURCE, day))
                .as("a CONFERMATA booking must hide %s", at)
                .extracting(AvailableTime::startAt).doesNotContain(at);

        // Cancelling it at the patient's request must free the time again.
        BookingView cancelled = bookings.cancel(b.id(), new CancelRequest("Richiesta del paziente"));
        assertThat(cancelled.status()).isEqualTo(Booking.CANCELLED);

        assertThat(availability.forResource(RESOURCE, day))
                .as("DEM-38: after cancelling %s (status %s), its time %s must be offered again", b.id(), Booking.CANCELLED, at)
                .extracting(AvailableTime::startAt).contains(at);
    }

    @Test
    @DisplayName("DEM-38: the cancelled seed booking PR-2026-00590 (17/11 14:10) is offered again")
    void seedCancelledBookingTimeIsOfferedAgain() {
        LocalDateTime at = LocalDateTime.of(2026, 11, 17, 14, 10);
        assumeFalse(at.toLocalDate().isBefore(LocalDate.now()), "17/11/2026 is in the past: availability returns nothing");

        Booking seed = bookingRepository.findById("PR-2026-00590").orElseThrow();
        assertThat(seed.getStatus()).as("precondition: seed booking is cancelled").isEqualTo(Booking.CANCELLED);

        assertThat(availability.forResource(RESOURCE, at.toLocalDate()))
                .as("DEM-38: PR-2026-00590 is ANNULLATA, so %s must be offered for %s", at, RESOURCE)
                .extracting(AvailableTime::startAt).contains(at);
    }
}
