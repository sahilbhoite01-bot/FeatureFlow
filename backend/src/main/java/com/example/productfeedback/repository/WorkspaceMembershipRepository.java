package com.example.productfeedback.repository;

import com.example.productfeedback.model.WorkspaceMembership;
import com.example.productfeedback.model.WorkspaceRole;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface WorkspaceMembershipRepository extends JpaRepository<WorkspaceMembership, Long> {
    List<WorkspaceMembership> findByUserIdOrderByCompanyId(Long userId);
    List<WorkspaceMembership> findByCompanyIdOrderByUserId(Long companyId);
    Optional<WorkspaceMembership> findByCompanyIdAndUserId(Long companyId, Long userId);
    long countByCompanyIdAndRole(Long companyId, WorkspaceRole role);
}
