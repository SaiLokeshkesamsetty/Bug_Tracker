package com.example.moviebooking.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.beans.factory.annotation.Autowired;
import com.example.moviebooking.repository.UserRepository;
import com.example.moviebooking.model.User;
import java.util.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Autowired
    private UserRepository userRepository;
    private Map<String, Long> sessions = new HashMap<>(); // token -> userId

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User u) {
        if (userRepository.findByUsername(u.getUsername()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error","username_exists"));
        }
        u.setRole("CUSTOMER");
        userRepository.save(u);
        return ResponseEntity.ok(Map.of("message","registered"));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String,String> body) {
        String username = body.get("username");
        String password = body.get("password");
        var userOpt = userRepository.findByUsername(username);
        if (userOpt.isEmpty() || !userOpt.get().getPassword().equals(password)) {
            return ResponseEntity.status(401).body(Map.of("error","invalid_credentials"));
        }
        String token = UUID.randomUUID().toString();
        sessions.put(token, userOpt.get().getId());
        return ResponseEntity.ok(Map.of("token", token, "userId", userOpt.get().getId()));
    }

    // Simple endpoint to get current user by token
    @GetMapping("/me")
    public ResponseEntity<?> me(@RequestHeader("Authorization") String token) {
        if (token==null||!sessions.containsKey(token)) return ResponseEntity.status(401).build();
        Long uid = sessions.get(token);
        return userRepository.findById(uid)
            .map(u->ResponseEntity.ok(u))
            .orElse(ResponseEntity.status(404).build());
    }
}
