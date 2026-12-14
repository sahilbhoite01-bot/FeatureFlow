package com.example.productfeedback.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Entity
@Table(name = "workspace_invitations")
public class WorkspaceInvitation {
    @Id
    private String id;
    private Long companyId;
    private Long invitedBy;
    private String email;
    private String tokenHash;
    @Enumerated(EnumType.STRING)
    private WorkspaceRole role;
    private Instant expiresAt;
    private Instant acceptedAt;

    protected WorkspaceInvitation() {}

    public WorkspaceInvitation(Long companyId, Long invitedBy, String email, String tokenHash, WorkspaceRole role) {
        this.id = UUID.randomUUID().toString();
        this.companyId = companyId;
        this.invitedBy = invitedBy;
        this.email = email;
        this.tokenHash = tokenHash;
        this.role = role;
        this.expiresAt = Instant.now().plus(48, ChronoUnit.HOURS);
    }

    public Long getCompanyId() { return companyId; }
    public String getEmail() { return email; }
    public WorkspaceRole getRole() { return role; }

    public boolean isPending() {
        return acceptedAt == null && expiresAt.isAfter(Instant.now());
    }

    public void accept() { acceptedAt = Instant.now(); }
}
