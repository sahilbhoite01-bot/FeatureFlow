package com.example.productfeedback.security;

import com.example.productfeedback.model.WorkspaceRole;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.util.Objects;

public record AccountPrincipal(Long userId, Long companyId, String email, String name, String role, String sessionId,
                               WorkspaceRole workspaceRole)
        implements Principal {

    @Override
    public String getName() {
        return email;
    }

    public Long requireUserId() {
        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "A personal account is required");
        }
        return userId;
    }

    public Long requireCompanyId() {
        if (companyId == null) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "A company account is required");
        }
        return companyId;
    }

    public void requireCompany(Long requestedCompanyId) {
        if (!Objects.equals(requireCompanyId(), requestedCompanyId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Workspace access denied");
        }
    }

    public AccountPrincipal withWorkspace(Long id, WorkspaceRole membershipRole) {
        return new AccountPrincipal(userId, id, email, name, role, sessionId, membershipRole);
    }

    public boolean canManageRoadmap(Long workspaceId) {
        return workspaceId != null && Objects.equals(companyId, workspaceId)
                && workspaceRole != null && workspaceRole.canManageRoadmap();
    }

    public Long requireFeedbackModerator() {
        Long workspaceId = requireCompanyId();
        if (workspaceRole == null || !workspaceRole.canModerate()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Moderation access is required");
        }
        return workspaceId;
    }

    public void requireWorkspaceAdmin(Long workspaceId) {
        requireCompany(workspaceId);
        if (workspaceRole == null || !workspaceRole.canManageMembers()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Workspace administration access is required");
        }
    }

    public boolean isPlatformOperator() {
        return "ADMIN".equals(role) || "SUPER_ADMIN".equals(role);
    }
}
