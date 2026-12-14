package com.example.productfeedback.controller;

import com.example.productfeedback.model.Company;
import com.example.productfeedback.model.Feature;
import com.example.productfeedback.model.User;
import com.example.productfeedback.repository.*;
import com.example.productfeedback.service.CompanyService;
import com.example.productfeedback.service.FeatureService;
import com.example.productfeedback.service.UserService;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAuthority('ADMIN')")
public class AdminController {

    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final FeatureRepository featureRepository;
    private final VoteRepository voteRepository;
    private final FeedbackRepository feedbackRepository;
    private final ReviewRepository reviewRepository;
    private final CompanyService companyService;
    private final FeatureService featureService;
    private final PasswordEncoder passwordEncoder;
    private final UserService userService;

    public AdminController(CompanyRepository companyRepository,
                           UserRepository userRepository,
                           FeatureRepository featureRepository,
                           VoteRepository voteRepository,
                           FeedbackRepository feedbackRepository,
                           ReviewRepository reviewRepository,
                           CompanyService companyService,
                           FeatureService featureService,
                           PasswordEncoder passwordEncoder, UserService userService) {
        this.companyRepository = companyRepository;
        this.userRepository = userRepository;
        this.featureRepository = featureRepository;
        this.voteRepository = voteRepository;
        this.feedbackRepository = feedbackRepository;
        this.reviewRepository = reviewRepository;
        this.companyService = companyService;
        this.featureService = featureService;
        this.passwordEncoder = passwordEncoder;
        this.userService = userService;
    }

    @GetMapping("/companies")
    public ResponseEntity<?> getAllCompanies(
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "0") int size) {
        if (size > 0) {
            Pageable pageable = PageRequest.of(page, size);
            Page<Company> paged = companyRepository.findAll(pageable);
            return ResponseEntity.ok(Map.of(
                "content", paged.getContent(),
                "totalElements", paged.getTotalElements(),
                "totalPages", paged.getTotalPages(),
                "number", paged.getNumber()
            ));
        }
        return ResponseEntity.ok(companyRepository.findAll());
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers(
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "0") int size) {
        if (size > 0) {
            Pageable pageable = PageRequest.of(page, size);
            Page<User> paged = userRepository.findAll(pageable);
            return ResponseEntity.ok(Map.of(
                "content", paged.getContent(),
                "totalElements", paged.getTotalElements(),
                "totalPages", paged.getTotalPages(),
                "number", paged.getNumber()
            ));
        }
        return ResponseEntity.ok(userRepository.findAll());
    }

    @GetMapping("/features")
    public ResponseEntity<?> getAllFeatures(
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "0") int size) {
        if (size > 0) {
            Pageable pageable = PageRequest.of(page, size);
            Page<Feature> paged = featureRepository.findAll(pageable);
            return ResponseEntity.ok(Map.of(
                "content", paged.getContent(),
                "totalElements", paged.getTotalElements(),
                "totalPages", paged.getTotalPages(),
                "number", paged.getNumber()
            ));
        }
        return ResponseEntity.ok(featureRepository.findAll());
    }

    @PostMapping("/companies")
    public ResponseEntity<?> createCompany(@RequestBody Map<String, String> body) {
        try {
            String companyName = body.get("companyName");
            String companyIdentifier = body.get("companyIdentifier");
            String adminEmail = body.get("adminEmail");
            String password = body.get("password");

            if (companyName == null || companyIdentifier == null || adminEmail == null || password == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "All fields are required"));
            }

            if (companyRepository.findByCompanyIdentifier(companyIdentifier).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Company ID already exists"));
            }
            if (companyRepository.findByAdminEmail(adminEmail).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Admin email already registered"));
            }

            Company company = new Company();
            company.setCompanyName(companyName);
            company.setCompanyIdentifier(companyIdentifier);
            company.setAdminEmail(adminEmail);
            company.setPassword(passwordEncoder.encode(password));
            companyRepository.save(company);

            return ResponseEntity.ok(Map.of("success", true, "message", "Company created successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/companies/{id}")
    public ResponseEntity<?> deleteCompany(@PathVariable Long id) {
        try {
            companyService.deleteCompany(id);
            return ResponseEntity.ok(Map.of("success", true, "message", "Company and all associated data deleted"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        if (!userRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        userService.deleteAccountById(id);
        return ResponseEntity.ok(Map.of("success", true, "message", "User deleted"));
    }

    @DeleteMapping("/features/{id}")
    public ResponseEntity<?> deleteFeature(@PathVariable Long id) {
        try {
            featureService.adminDeleteFeature(id);
            return ResponseEntity.ok(Map.of("success", true, "message", "Feature deleted"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        long totalUsers = userRepository.count();
        long totalCompanies = companyRepository.count();
        long totalFeatures = featureRepository.count();
        long pendingFeatures = featureRepository.countByStatus("PENDING");
        long totalVotes = voteRepository.count();

        return ResponseEntity.ok(Map.of(
            "totalUsers", totalUsers,
            "totalCompanies", totalCompanies,
            "totalFeatures", totalFeatures,
            "pendingFeatures", pendingFeatures,
            "totalVotes", totalVotes
        ));
    }

    @GetMapping("/recent-activity")
    public ResponseEntity<?> getRecentActivity() {
        return ResponseEntity.ok(featureRepository.findTop10ByOrderByCreatedAtDesc());
    }
}
