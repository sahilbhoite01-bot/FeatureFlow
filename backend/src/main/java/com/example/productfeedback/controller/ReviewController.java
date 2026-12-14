package com.example.productfeedback.controller;

import com.example.productfeedback.model.Review;
import com.example.productfeedback.model.User;
import com.example.productfeedback.service.ReviewService;
import com.example.productfeedback.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewService reviewService;
    private final UserService userService;

    public ReviewController(ReviewService reviewService, UserService userService) {
        this.reviewService = reviewService;
        this.userService = userService;
    }

    @GetMapping
    public ResponseEntity<?> getReviews(@RequestParam Long companyId) {
        try {
            return ResponseEntity.ok(reviewService.getReviews(companyId));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> addReview(Authentication auth, @RequestBody Map<String, Object> body) {
        try {
            String email = auth.getName();
            User user = userService.getProfile(email);
            Long companyId = Long.valueOf(body.get("companyId").toString());
            int rating = Integer.parseInt(body.get("rating").toString());
            String comment = (String) body.get("comment");
            Review review = reviewService.addReview(companyId, user.getId(), user.getName(), rating, comment);
            return ResponseEntity.ok(review);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
