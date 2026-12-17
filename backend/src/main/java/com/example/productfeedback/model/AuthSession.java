package com.example.productfeedback.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "auth_sessions")
public class AuthSession {
    @Id
    private String id;
    private Long userId;
    private Long companyId;
    private String refreshHash;
    private Instant expiresAt;
    private boolean revoked;
    private boolean personalOnly;

    protected AuthSession() {}

    public AuthSession(String id, Long userId, Long companyId, String refreshHash, Instant expiresAt, boolean personalOnly) {
        this.id = id;
        this.userId = userId;
        this.companyId = companyId;
        this.refreshHash = refreshHash;
        this.expiresAt = expiresAt;
        this.personalOnly = personalOnly;
    }

    public String getId() { return id; }
    public Long getUserId() { return userId; }
    public Long getCompanyId() { return companyId; }
    public void setRefreshHash(String refreshHash) { this.refreshHash = refreshHash; }
    public Instant getExpiresAt() { return expiresAt; }
    public boolean isPersonalOnly() { return personalOnly; }
    public void revoke() { this.revoked = true; }

    public boolean isActive() {
        return !revoked && expiresAt.isAfter(Instant.now());
    }
}
