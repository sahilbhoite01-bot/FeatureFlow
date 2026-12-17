package com.example.productfeedback.service;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class GoogleIdentityTests {
    private final GoogleSignIn google = new GoogleSignIn("client-id", "client-secret", "http://localhost:3000");

    @Test
    void acceptsAnAuthoritativeIdentityForThisClient() {
        var identity = google.verifiedIdentity(token().claim("email", "Customer@EXAMPLE.com")
                .claim("hd", "example.com").build(), "expected-nonce");
        assertEquals("customer@example.com", identity.email());
        assertEquals("google-subject", identity.subject());
    }

    @Test
    void rejectsWrongAudienceNonceOrUnverifiedEmail() {
        assertThrows(ResponseStatusException.class, () -> google.verifiedIdentity(
                token().audience(List.of("different-client")).build(), "expected-nonce"));
        assertThrows(ResponseStatusException.class, () -> google.verifiedIdentity(token().build(), "wrong-nonce"));
        assertThrows(ResponseStatusException.class, () -> google.verifiedIdentity(
                token().claim("email_verified", false).build(), "expected-nonce"));
    }

    @Test
    void rejectsAnEmailFromAnUnmanagedDomain() {
        var exception = assertThrows(ResponseStatusException.class, () -> google.verifiedIdentity(
                token().claim("email", "customer@example.com").build(), "expected-nonce"));
        assertEquals(HttpStatus.UNPROCESSABLE_ENTITY, exception.getStatusCode());
    }

    private Jwt.Builder token() {
        Instant now = Instant.now();
        return Jwt.withTokenValue("id-token").header("alg", "RS256")
                .issuer("https://accounts.google.com").audience(List.of("client-id")).subject("google-subject")
                .issuedAt(now).expiresAt(now.plusSeconds(120)).claim("nonce", "expected-nonce")
                .claim("email", "customer@gmail.com").claim("email_verified", true);
    }
}
