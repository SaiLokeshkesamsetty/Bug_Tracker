package com.example.moviebooking.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;
import com.example.moviebooking.repository.BookingRepository;
import com.example.moviebooking.repository.ShowRepository;
import com.example.moviebooking.repository.UserRepository;
import com.example.moviebooking.model.Booking;
import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    @Autowired private BookingRepository bookingRepository;
    @Autowired private ShowRepository showRepository;
    @Autowired private UserRepository userRepository;

    @PostMapping("/create")
    public Object create(@RequestHeader("Authorization") String token, @RequestBody Map<String,Object> body) {
        // For demo: token check omitted; in real app validate token.
        Long userId = ((Number)body.get("userId")).longValue();
        Long showId = ((Number)body.get("showId")).longValue();
        String seats = (String) body.get("seats");
        Double amount = Double.valueOf(body.get("amount").toString());

        Booking b = new Booking();
        b.setUser(userRepository.findById(userId).orElse(null));
        b.setShow(showRepository.findById(showId).orElse(null));
        b.setSeats(seats);
        b.setBookedAt(LocalDateTime.now());
        b.setAmount(amount);
        return bookingRepository.save(b);
    }
}
