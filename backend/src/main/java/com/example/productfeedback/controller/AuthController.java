package com.example.productfeedback.controller;

import com.example.productfeedback.dto.LoginRequest;
import com.example.productfeedback.dto.SignupRequest;
import com.example.productfeedback.model.User;
import com.example.productfeedback.service.AuthService;
import com.example.productfeedback.service.JwtService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;

    public AuthController(AuthService authService, JwtService jwtService) {
        this.authService = authService;
        this.jwtService = jwtService;   // ✅ FIXED HERE
    }

    // ---------------- REGISTER ----------------
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody SignupRequest request) throws Exception {

        authService.register(
                request.getName(),
                request.getEmail(),
                request.getPassword()
        );

        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "message", "User registered successfully"
                )
        );
    }

    // ---------------- LOGIN ----------------
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) throws Exception {

        User user = authService.login(
                request.getEmail(),
                request.getPassword()
        );

        String token = jwtService.generateToken(user.getEmail());  // ✅ Correct usage

        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "token", token,
                        "type", "Bearer"
                )
        );
    }
}
