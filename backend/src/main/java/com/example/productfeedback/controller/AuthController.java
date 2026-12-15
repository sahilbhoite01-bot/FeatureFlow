package com.example.productfeedback.controller;

import com.example.productfeedback.dto.ForgotPasswordRequest;
import com.example.productfeedback.dto.LoginRequest;
import com.example.productfeedback.dto.ResetPasswordRequest;
import com.example.productfeedback.dto.SignupRequest;
import com.example.productfeedback.security.AccountPrincipal;
import com.example.productfeedback.security.SessionCookie;
import com.example.productfeedback.service.AuthService;
import com.example.productfeedback.service.EmailVerificationService;
import com.example.productfeedback.service.JwtService;
import com.example.productfeedback.service.SessionService;
import com.example.productfeedback.model.User;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final SessionService sessions;
    private final SessionCookie sessionCookie;
    private final EmailVerificationService verification;

    public AuthController(AuthService authService, SessionService sessions, SessionCookie sessionCookie,
                          EmailVerificationService verification) {
        this.authService = authService;
        this.sessions = sessions;
        this.sessionCookie = sessionCookie;
        this.verification = verification;
    }

    @PostMapping("/register")
    public Map<String, Object> register(@Valid @RequestBody SignupRequest request) throws Exception {
        authService.register(request.getName(), request.getEmail(), request.getPassword());
        return Map.of("success", true, "message", "User registered successfully");
    }

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody LoginRequest request, HttpServletResponse response) {
        User account = authService.login(request.getEmail(), request.getPassword());
        if (request.getExpectedRole() != null && !request.getExpectedRole().equals(JwtService.userRole(account))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials for this sign-in page");
        }
        return sessionCookie.respond(response, sessions.issue(account));
    }

    @PostMapping("/refresh")
    public Map<String, Object> refreshToken(@CookieValue(name = SessionCookie.NAME, required = false) String secret,
                                           @RequestHeader(name = SessionCookie.HEADER, required = false) String intent,
                                           HttpServletResponse response) {
        sessionCookie.requireBrowserIntent(intent);
        return sessionCookie.respond(response, sessions.rotate(secret));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@CookieValue(name = SessionCookie.NAME, required = false) String secret,
                                       @RequestHeader(name = SessionCookie.HEADER, required = false) String intent,
                                       @AuthenticationPrincipal AccountPrincipal actor, HttpServletResponse response) {
        sessionCookie.requireBrowserIntent(intent);
        sessions.revoke(secret, actor);
        sessionCookie.clear(response);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/notification-session")
    public ResponseEntity<Long> notificationSession(@AuthenticationPrincipal AccountPrincipal actor) {
        return ResponseEntity.ok().header("Cache-Control", "no-store").body(actor.requireUserId());
    }

    @PostMapping("/forgot-password")
    public Map<String, Object> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        authService.forgotPassword(request.getEmail());
        return Map.of("success", true, "message", "If the email exists, a reset link has been sent");
    }

    @PostMapping("/reset-password")
    public Map<String, Object> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request.getToken(), request.getNewPassword());
        return Map.of("success", true, "message", "Password reset successfully");
    }

    @PostMapping("/verify-email")
    public Map<String, Object> verifyEmail(@Valid @RequestBody VerificationInput input) {
        verification.verify(input.token());
        return Map.of("success", true, "message", "Email address verified");
    }

    @PostMapping("/resend-verification")
    public Map<String, Object> resendVerification(@Valid @RequestBody ForgotPasswordRequest request) {
        verification.resend(request.getEmail());
        return Map.of("success", true, "message", "If verification is needed, a link has been sent");
    }

    public record VerificationInput(@NotBlank @Size(max = 100) String token) {}
}
