package com.example.productfeedback.service;

import com.example.productfeedback.model.User;
import com.example.productfeedback.repository.AuthSessionRepository;
import com.example.productfeedback.repository.PasswordResetTokenRepository;
import com.example.productfeedback.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordResetTokenRepository resetTokenRepository;

    @Mock
    private EmailService emailService;

    private PasswordEncoder passwordEncoder;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        authService = new AuthService(userRepository, passwordEncoder, resetTokenRepository, emailService,
                mock(AuthSessionRepository.class), mock(EmailVerificationService.class));
    }

    @Test
    void register_shouldCreateUser() throws Exception {
        when(userRepository.findByEmail("test@test.com")).thenReturn(Optional.empty());
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        authService.register("Test", "test@test.com", "password123");

        verify(userRepository).save(any(User.class));
    }

    @Test
    void register_shouldThrowWhenEmailExists() {
        when(userRepository.findByEmail("existing@test.com")).thenReturn(Optional.of(new User()));

        assertThrows(Exception.class, () ->
            authService.register("Test", "existing@test.com", "password123")
        );
    }

    @Test
    void login_shouldReturnUserOnValidCredentials() throws Exception {
        User user = new User();
        user.setEmail("test@test.com");
        user.setPassword(passwordEncoder.encode("password123"));
        user.setRole("USER");

        when(userRepository.findByEmail("test@test.com")).thenReturn(Optional.of(user));

        User result = authService.login("test@test.com", "password123");
        assertNotNull(result);
        assertEquals("test@test.com", result.getEmail());
    }

    @Test
    void login_shouldThrowOnInvalidPassword() {
        User user = new User();
        user.setEmail("test@test.com");
        user.setPassword(passwordEncoder.encode("password123"));

        when(userRepository.findByEmail("test@test.com")).thenReturn(Optional.of(user));

        assertThrows(Exception.class, () ->
            authService.login("test@test.com", "wrongpassword")
        );
    }
}
