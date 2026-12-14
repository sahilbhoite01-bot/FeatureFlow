package com.example.productfeedback.repository;

import com.example.productfeedback.model.FeatureSubscription;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FeatureSubscriptionRepository extends JpaRepository<FeatureSubscription, Long> {
    Optional<FeatureSubscription> findByUserIdAndFeatureIdAndPersonalAccountTrue(Long userId, Long featureId);
    List<FeatureSubscription> findByUserIdAndPersonalAccountTrue(Long userId);
    List<FeatureSubscription> findByFeatureIdAndPersonalAccountTrue(Long featureId);
    boolean existsByUserIdAndFeatureIdAndPersonalAccountTrue(Long userId, Long featureId);
    long countByFeatureIdAndPersonalAccountTrue(Long featureId);
}
