package com.example.moviebooking.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;
import com.example.moviebooking.repository.MovieRepository;
import com.example.moviebooking.model.Movie;
import java.util.List;

@RestController
@RequestMapping("/api/movies")
public class MovieController {
    @Autowired
    private MovieRepository movieRepository;

    @GetMapping
    public List<Movie> list() { return movieRepository.findAll(); }

    @PostMapping
    public Movie create(@RequestBody Movie m) { return movieRepository.save(m); }

    @GetMapping("/{id}")
    public Movie get(@PathVariable Long id) { return movieRepository.findById(id).orElse(null); }
}
