package com.example.productfeedback.controller;

import com.example.productfeedback.model.Feature;
import com.example.productfeedback.model.User;
import com.example.productfeedback.repository.FeatureRepository;
import com.example.productfeedback.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users/public")
public class PublicUserController {

    private final UserRepository userRepository;
    private final FeatureRepository featureRepository;

    public PublicUserController(UserRepository userRepository, FeatureRepository featureRepository) {
        this.userRepository = userRepository;
        this.featureRepository = featureRepository;
    }

    @GetMapping("/{userId}")
    public ResponseEntity<Map<String, Object>> getUserProfile(@PathVariable Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        List<Feature> features = featureRepository.findByUserIdAndPersonalAuthorTrue(userId);
        int totalVotes = features.stream().mapToInt(Feature::getVotes).sum();
        return ResponseEntity.ok(Map.of(
            "id", user.getId(),
            "name", user.getName(),
            "totalFeatures", features.size(),
            "totalVotes", totalVotes,
            "features", features
        ));
    }
}
