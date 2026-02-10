package com.bookmyshow.service;

import com.bookmyshow.dto.ScreenRequest;
import com.bookmyshow.dto.TheatreRequest;
import com.bookmyshow.entity.Booking;
import com.bookmyshow.entity.Payment;
import com.bookmyshow.entity.Screen;
import com.bookmyshow.entity.Seat;
import com.bookmyshow.entity.Show;
import com.bookmyshow.entity.Theatre;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.BookingRepository;
import com.bookmyshow.repository.BookingSeatRepository;
import com.bookmyshow.repository.PaymentRepository;
import com.bookmyshow.repository.ScreenRepository;
import com.bookmyshow.repository.SeatRepository;
import com.bookmyshow.repository.ShowRepository;
import com.bookmyshow.repository.TheatreRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class TheatreService {

    @Autowired
    private TheatreRepository theatreRepository;

    @Autowired
    private ScreenRepository screenRepository;

    @Autowired
    private SeatRepository seatRepository;

    @Autowired
    private ShowRepository showRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private BookingSeatRepository bookingSeatRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    public Theatre createTheatre(TheatreRequest request) {
        Theatre theatre = new Theatre();
        theatre.setName(request.getName());
        theatre.setCity(request.getCity());
        theatre.setAddress(request.getAddress());
        return theatreRepository.save(theatre);
    }

    public Theatre updateTheatre(Long id, TheatreRequest request) {
        Theatre theatre = theatreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Theatre not found with id: " + id));

        theatre.setName(request.getName());
        theatre.setCity(request.getCity());
        theatre.setAddress(request.getAddress());
        return theatreRepository.save(theatre);
    }

    @Transactional
    public void deleteTheatre(Long id) {
        Theatre theatre = theatreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Theatre not found with id: " + id));

        // Get all screens for this theatre
        List<Screen> screens = screenRepository.findByTheatreId(id);

        // Delete each screen and its dependencies
        for (Screen screen : screens) {
            // Get all shows for this screen
            List<Show> shows = showRepository.findByScreenId(screen.getId());

            // Delete all shows and their dependencies
            for (Show show : shows) {
                // Get all bookings for this show
                List<Booking> bookings = bookingRepository.findByShowId(show.getId());

                // Delete all booking seats and bookings
                for (Booking booking : bookings) {
                    // Delete payment first if exists
                    Payment payment = paymentRepository.findByBookingId(booking.getId()).orElse(null);
                    if (payment != null) {
                        paymentRepository.delete(payment);
                    }

                    bookingSeatRepository.deleteAll(bookingSeatRepository.findByBookingId(booking.getId()));
                    bookingRepository.delete(booking);
                }

                // Delete the show
                showRepository.delete(show);
            }

            // Delete all seats for this screen
            seatRepository.deleteByScreenId(screen.getId());

            // Delete the screen itself
            screenRepository.delete(screen);
        }

        // Finally delete the theatre
        theatreRepository.delete(theatre);
    }

    public Theatre getTheatreById(Long id) {
        return theatreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Theatre not found with id: " + id));
    }

    public List<Theatre> getAllTheatres() {
        return theatreRepository.findAll();
    }

    public List<Theatre> getTheatresByCity(String city) {
        return theatreRepository.findByCity(city);
    }

    @Transactional
    public Screen createScreen(ScreenRequest request) {
        Theatre theatre = theatreRepository.findById(request.getTheatreId())
                .orElseThrow(
                        () -> new ResourceNotFoundException("Theatre not found with id: " + request.getTheatreId()));

        Screen screen = new Screen();
        screen.setTheatre(theatre);
        screen.setScreenNumber(request.getScreenNumber());
        screen.setTotalSeats(request.getTotalSeats());
        Screen savedScreen = screenRepository.save(screen);

        // If rows and seatsPerRow are provided, automatically create seats
        if (request.getRows() != null && request.getSeatsPerRow() != null) {
            createSeatsForScreen(savedScreen.getId(), request.getRows(), request.getSeatsPerRow(), "");
        }

        return savedScreen;
    }

    @Transactional
    public void deleteScreen(Long id) {
        Screen screen = screenRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Screen not found with id: " + id));

        // Get all shows for this screen
        List<Show> shows = showRepository.findByScreenId(id);

        // Delete all shows and their dependencies
        for (Show show : shows) {
            // Get all bookings for this show
            List<Booking> bookings = bookingRepository.findByShowId(show.getId());

            // Delete all booking seats and bookings
            for (Booking booking : bookings) {
                // Delete payment first if exists
                Payment payment = paymentRepository.findByBookingId(booking.getId()).orElse(null);
                if (payment != null) {
                    paymentRepository.delete(payment);
                }

                bookingSeatRepository.deleteAll(bookingSeatRepository.findByBookingId(booking.getId()));
                bookingRepository.delete(booking);
            }

            // Delete the show
            showRepository.delete(show);
        }

        // Delete all seats for this screen
        seatRepository.deleteByScreenId(id);

        // Finally delete the screen
        screenRepository.delete(screen);
    }

    public void createSeatsForScreen(Long screenId, int rows, int seatsPerRow, String seatTypeDistribution) {
        Screen screen = screenRepository.findById(screenId)
                .orElseThrow(() -> new ResourceNotFoundException("Screen not found with id: " + screenId));

        // Validate inputs
        if (rows <= 0 || rows > 20) {
            throw new IllegalArgumentException("Rows must be between 1 and 20");
        }
        if (seatsPerRow <= 0 || seatsPerRow > 30) {
            throw new IllegalArgumentException("Seats per row must be between 1 and 30");
        }

        List<Seat> seats = new ArrayList<>();
        String[] rowLabels = { "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R",
                "S", "T" };

        try {
            for (int i = 0; i < rows; i++) {
                Seat.SeatType seatType = getSeatTypeForRow(i, rows);
                for (int j = 1; j <= seatsPerRow; j++) {
                    Seat seat = new Seat();
                    seat.setScreen(screen);
                    seat.setRowNumber(rowLabels[i]);
                    seat.setSeatNumber(j);
                    seat.setSeatType(seatType);
                    seats.add(seat);
                }
            }

            // Save in batches to avoid memory issues
            int batchSize = 50;
            for (int i = 0; i < seats.size(); i += batchSize) {
                int end = Math.min(i + batchSize, seats.size());
                seatRepository.saveAll(seats.subList(i, end));
            }
        } catch (Exception e) {
            throw new RuntimeException("Error creating seats: " + e.getMessage(), e);
        }
    }

    private Seat.SeatType getSeatTypeForRow(int rowIndex, int totalRows) {
        if (rowIndex < totalRows / 3) {
            return Seat.SeatType.PLATINUM;
        } else if (rowIndex < (2 * totalRows) / 3) {
            return Seat.SeatType.GOLD;
        } else {
            return Seat.SeatType.SILVER;
        }
    }

    public List<Screen> getScreensByTheatreId(Long theatreId) {
        return screenRepository.findByTheatreId(theatreId);
    }
}
