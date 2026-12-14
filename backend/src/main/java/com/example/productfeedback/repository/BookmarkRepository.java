package com.example.productfeedback.repository;

import com.example.productfeedback.model.Bookmark;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BookmarkRepository extends JpaRepository<Bookmark, Long> {
    List<Bookmark> findByUserIdAndPersonalAccountTrue(Long userId);
    Optional<Bookmark> findByUserIdAndFeatureIdAndPersonalAccountTrue(Long userId, Long featureId);
    boolean existsByUserIdAndFeatureIdAndPersonalAccountTrue(Long userId, Long featureId);
    void deleteByUserIdAndFeatureIdAndPersonalAccountTrue(Long userId, Long featureId);
}
