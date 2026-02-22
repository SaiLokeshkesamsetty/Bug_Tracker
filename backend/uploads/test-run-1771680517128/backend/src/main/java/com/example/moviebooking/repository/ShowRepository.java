package com.example.moviebooking.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.moviebooking.model.Show;

public interface ShowRepository extends JpaRepository<Show, Long> {}
