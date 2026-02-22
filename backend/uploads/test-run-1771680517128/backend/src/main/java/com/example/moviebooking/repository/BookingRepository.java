package com.example.moviebooking.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.moviebooking.model.Booking;

public interface BookingRepository extends JpaRepository<Booking, Long> {}
