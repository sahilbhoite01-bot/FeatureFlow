package com.example.productfeedback.service;

import com.example.productfeedback.model.Review;
import com.example.productfeedback.repository.ReviewRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;

    public ReviewService(ReviewRepository reviewRepository) {
        this.reviewRepository = reviewRepository;
    }

    public Review addReview(Long companyId, Long userId, String userName, int rating, String comment) {
        Review review = new Review(companyId, userId, userName, rating, comment);
        return reviewRepository.save(review);
    }

    public List<Review> getReviews(Long companyId) {
        return reviewRepository.findByCompanyIdOrderByCreatedAtDesc(companyId);
    }
}
