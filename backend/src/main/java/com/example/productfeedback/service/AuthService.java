package com.example.productfeedback.service;

import com.example.productfeedback.model.User;
import com.example.productfeedback.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ---------------- REGISTER ----------------
    public void register(String name, String email, String password) throws Exception {

        if (userRepository.findByEmail(email).isPresent()) {
            throw new Exception("User already exists");
        }

        User user = new User();
        user.setId(UUID.randomUUID().toString());
        user.setName(name);
        user.setEmail(email);

        // ✅ IMPORTANT: Encode password before saving to Redis
        user.setPassword(passwordEncoder.encode(password));

        userRepository.save(user); // ✅ Stored in Redis
    }

    // ---------------- LOGIN ----------------
    public User login(String email, String password) throws Exception {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new Exception("User not found"));

        // ✅ IMPORTANT: Match encoded password
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new Exception("Invalid credentials");
        }

        return user;
    }
}
