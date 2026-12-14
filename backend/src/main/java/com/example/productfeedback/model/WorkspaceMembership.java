package com.example.productfeedback.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "workspace_memberships")
public class WorkspaceMembership {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long companyId;
    private Long userId;
    @Enumerated(EnumType.STRING)
    private WorkspaceRole role;
    private Instant createdAt;

    protected WorkspaceMembership() {}

    public WorkspaceMembership(Long companyId, Long userId, WorkspaceRole role) {
        this.companyId = companyId;
        this.userId = userId;
        this.role = role;
        this.createdAt = Instant.now();
    }

    public Long getCompanyId() { return companyId; }
    public Long getUserId() { return userId; }
    public WorkspaceRole getRole() { return role; }
    public void setRole(WorkspaceRole role) { this.role = role; }
}
