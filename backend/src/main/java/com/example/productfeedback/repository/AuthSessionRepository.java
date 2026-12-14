package com.example.productfeedback.repository;

import com.example.productfeedback.model.AuthSession;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface AuthSessionRepository extends JpaRepository<AuthSession, String> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<AuthSession> findByRefreshHash(String refreshHash);

    @Modifying
    @Query("update AuthSession session set session.revoked = true where session.userId = :userId")
    void revokeByUserId(Long userId);

    @Modifying
    @Query("update AuthSession session set session.revoked = true where session.companyId = :companyId")
    void revokeByCompanyId(Long companyId);
}
