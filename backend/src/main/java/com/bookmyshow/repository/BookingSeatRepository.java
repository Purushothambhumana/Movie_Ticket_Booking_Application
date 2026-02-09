package com.bookmyshow.repository;

import com.bookmyshow.entity.BookingSeat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookingSeatRepository extends JpaRepository<BookingSeat, Long> {
    List<BookingSeat> findByBookingId(Long bookingId);

    @Query("SELECT bs FROM BookingSeat bs WHERE bs.booking.show.id = :showId AND bs.booking.status = 'CONFIRMED'")
    List<BookingSeat> findBookedSeatsByShowId(@Param("showId") Long showId);
}
