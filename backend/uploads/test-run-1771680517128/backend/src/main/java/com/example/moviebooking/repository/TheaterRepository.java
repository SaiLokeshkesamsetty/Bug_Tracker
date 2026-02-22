package com.example.moviebooking.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.moviebooking.model.Theater;

public interface TheaterRepository extends JpaRepository<Theater, Long> {}
