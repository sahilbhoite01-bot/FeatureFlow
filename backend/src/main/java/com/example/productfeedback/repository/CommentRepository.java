package com.example.productfeedback.repository;

import com.example.productfeedback.model.Comment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByFeatureIdOrderByCreatedAtAsc(Long featureId);
    long countByFeatureId(Long featureId);
    List<Comment> findByUserId(Long userId);
    void deleteByUserId(Long userId);
}
