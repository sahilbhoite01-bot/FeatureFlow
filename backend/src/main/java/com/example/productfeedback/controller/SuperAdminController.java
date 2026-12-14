package com.example.productfeedback.controller;

import com.example.productfeedback.model.Company;
import com.example.productfeedback.model.Feature;
import com.example.productfeedback.model.User;
import com.example.productfeedback.dto.CompanyRegisterRequest;
import jakarta.validation.Valid;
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

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/super-admin")
@PreAuthorize("hasAuthority('SUPER_ADMIN')")
public class SuperAdminController {

    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final FeatureRepository featureRepository;
    private final VoteRepository voteRepository;
    private final CompanyService companyService;
    private final FeatureService featureService;
    private final PasswordEncoder passwordEncoder;
    private final UserService userService;

    public SuperAdminController(CompanyRepository companyRepository,
                                 UserRepository userRepository,
                                 FeatureRepository featureRepository,
                                 VoteRepository voteRepository,
                                 CompanyService companyService,
                                 FeatureService featureService,
                                 PasswordEncoder passwordEncoder, UserService userService) {
        this.companyRepository = companyRepository;
        this.userRepository = userRepository;
        this.featureRepository = featureRepository;
        this.voteRepository = voteRepository;
        this.companyService = companyService;
        this.featureService = featureService;
        this.passwordEncoder = passwordEncoder;
        this.userService = userService;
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

    @GetMapping("/features")
    public ResponseEntity<?> getAllFeatures(
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "0") int size) {
        if (size > 0) {
            Pageable pageable = PageRequest.of(page, size);
            Page<com.example.productfeedback.model.Feature> paged = featureRepository.findAll(pageable);
            return ResponseEntity.ok(Map.of(
                "content", paged.getContent(),
                "totalElements", paged.getTotalElements(),
                "totalPages", paged.getTotalPages(),
                "number", paged.getNumber()
            ));
        }
        return ResponseEntity.ok(featureRepository.findAll());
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
    public List<Feature> getRecentActivity() {
        return featureRepository.findTop10ByOrderByCreatedAtDesc();
    }

    @PostMapping("/companies")
    public Map<String, Object> createCompany(@Valid @RequestBody CompanyRegisterRequest request) {
        companyService.register(request.getCompanyName(), request.getCompanyId(), request.getEmail(), request.getPassword());
        return Map.of("success", true, "message", "Company created successfully");
    }

    @PostMapping("/users")
    public ResponseEntity<?> createUser(@RequestBody Map<String, String> body) {
        try {
            String name = body.get("name");
            String email = body.get("email");
            String password = body.get("password");
            String role = body.get("role");

            if (name == null || email == null || password == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Name, email, and password are required"));
            }

            if (userRepository.findByEmail(email).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email already in use"));
            }

            User user = new User();
            user.setName(name);
            user.setEmail(email);
            user.setPassword(passwordEncoder.encode(password));
            user.setRole(role != null ? role : "USER");
            userRepository.save(user);

            return ResponseEntity.ok(Map.of("success", true, "message", "User created"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<?> updateUserRole(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try {
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new Exception("User not found"));
            String newRole = body.get("role");
            if (newRole == null || (!newRole.equals("USER") && !newRole.equals("ADMIN") && !newRole.equals("SUPER_ADMIN") && !newRole.equals("COMPANY_ADMIN"))) {
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid role"));
            }
            user.setRole(newRole);
            userRepository.save(user);
            return ResponseEntity.ok(Map.of("success", true, "message", "Role updated"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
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

    @DeleteMapping("/companies/{id}")
    public ResponseEntity<?> deleteCompany(@PathVariable Long id) {
        try {
            companyService.deleteCompany(id);
            return ResponseEntity.ok(Map.of("success", true, "message", "Company and all associated data deleted"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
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
}
