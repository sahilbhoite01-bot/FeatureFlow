package com.example.productfeedback.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "email_verifications")
public class EmailVerification {
    @Id
    private Long userId;
    private String tokenHash;
    private String email;
    private Instant expiresAt;

    protected EmailVerification() {}

    public EmailVerification(Long userId, String tokenHash, String email, Instant expiresAt) {
        this.userId = userId;
        this.tokenHash = tokenHash;
        this.email = email;
        this.expiresAt = expiresAt;
    }

    public Long getUserId() { return userId; }
    public String getEmail() { return email; }
    public boolean isExpired() { return !expiresAt.isAfter(Instant.now()); }
}
