package com.example.productfeedback.repository;

import com.example.productfeedback.model.Vote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface VoteRepository extends JpaRepository<Vote, Long> {

    Optional<Vote> findByUserIdAndFeatureId(Long userId, Long featureId);

    long countByFeatureId(Long featureId);

    List<Vote> findByUserId(Long userId);

    void deleteByUserId(Long userId);

    void deleteByFeatureId(Long featureId);

    long count();

    List<Vote> findByFeatureIdIn(List<Long> featureIds);
}