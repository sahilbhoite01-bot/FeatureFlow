package com.example.productfeedback.repository;

import com.example.productfeedback.model.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface FeedbackRepository extends JpaRepository<Feedback, Long> {
    List<Feedback> findByCompanyId(Long companyId);
    Optional<Feedback> findByIdAndCompanyId(Long id, Long companyId);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select f from Feedback f where f.id = :id and f.companyId = :companyId")
    Optional<Feedback> findForUpdateByIdAndCompanyId(Long id, Long companyId);
    long countByCompanyIdAndIdIn(Long companyId, List<Long> ids);
    List<Feedback> findByUserId(Long userId);

    @Modifying
    @Query("UPDATE Feedback f SET f.status = :status WHERE f.companyId = :companyId AND f.id IN :ids")
    int batchUpdateStatus(@Param("ids") List<Long> ids, @Param("status") String status,
                          @Param("companyId") Long companyId);

    List<Feedback> findByCompanyIdAndCreatedAtBetween(Long companyId, LocalDateTime start, LocalDateTime end);
}
