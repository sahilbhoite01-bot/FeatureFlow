package com.example.productfeedback.repository;

import com.example.productfeedback.model.Feature;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import jakarta.persistence.LockModeType;

import java.util.List;
import java.util.Optional;

public interface FeatureRepository extends JpaRepository<Feature, Long>, JpaSpecificationExecutor<Feature> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select f from Feature f where f.id = :id")
    Optional<Feature> findForUpdateById(Long id);

    List<Feature> findByCompanyId(Long companyId);

    List<Feature> findByUserIdAndPersonalAuthorTrue(Long userId);

    long countByStatus(String status);

    List<Feature> findTop10ByOrderByCreatedAtDesc();
}
