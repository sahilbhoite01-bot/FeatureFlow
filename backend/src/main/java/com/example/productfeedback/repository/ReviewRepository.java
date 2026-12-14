package com.example.productfeedback.repository;

import com.example.productfeedback.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByCompanyIdOrderByCreatedAtDesc(Long companyId);
    List<Review> findByCompanyId(Long companyId);
}
