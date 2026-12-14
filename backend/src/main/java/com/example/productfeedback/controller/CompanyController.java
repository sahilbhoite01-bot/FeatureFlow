package com.example.productfeedback.controller;

import com.example.productfeedback.dto.CompanyRegisterRequest;
import com.example.productfeedback.dto.CompanyUpdateRequest;
import com.example.productfeedback.dto.LoginRequest;
import com.example.productfeedback.model.Company;
import com.example.productfeedback.model.Feature;
import com.example.productfeedback.model.Feedback;
import com.example.productfeedback.repository.CompanyRepository;
import com.example.productfeedback.repository.FeatureRepository;
import com.example.productfeedback.repository.FeedbackRepository;
import com.example.productfeedback.service.CompanyService;
import com.example.productfeedback.service.SessionService;
import com.example.productfeedback.security.AccountPrincipal;
import com.example.productfeedback.security.SessionCookie;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/companies")
public class CompanyController {

    private final CompanyService companyService;
    private final CompanyRepository companyRepository;
    private final FeatureRepository featureRepository;
    private final FeedbackRepository feedbackRepository;
    private final SessionService sessions;
    private final SessionCookie sessionCookie;

    public CompanyController(CompanyService companyService,
                             CompanyRepository companyRepository,
                             FeatureRepository featureRepository,
                             FeedbackRepository feedbackRepository,
                             SessionService sessions, SessionCookie sessionCookie) {
        this.companyService = companyService;
        this.companyRepository = companyRepository;
        this.featureRepository = featureRepository;
        this.feedbackRepository = feedbackRepository;
        this.sessions = sessions;
        this.sessionCookie = sessionCookie;
    }

    @GetMapping("/me")
    public ResponseEntity<Company> getMyCompany(@AuthenticationPrincipal AccountPrincipal actor) {
        return ResponseEntity.of(companyRepository.findById(actor.requireCompanyId()));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody CompanyRegisterRequest request) {
        Company company = companyService.register(
                request.getCompanyName(),
                request.getCompanyId(),
                request.getEmail(),
                request.getPassword()
        );

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Company registered successfully"
        ));
    }

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody LoginRequest request, HttpServletResponse response) {
        Company company = companyService.login(
                request.getEmail(),
                request.getPassword()
        );

        return sessionCookie.respond(response, sessions.issue(company));
    }

    @PostMapping("/refresh")
    public Map<String, Object> refreshToken(@CookieValue(name = SessionCookie.NAME, required = false) String secret,
                                            @RequestHeader(name = SessionCookie.HEADER, required = false) String intent,
                                            HttpServletResponse response) {
        sessionCookie.requireBrowserIntent(intent);
        return sessionCookie.respond(response, sessions.rotateCompany(secret));
    }

    @GetMapping
    public ResponseEntity<?> getAllCompanies(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw new IllegalArgumentException("Page must be nonnegative and size must be between 1 and 100");
        }
        if (search != null && !search.isBlank()) {
            List<Company> results = companyRepository.search(search);
            return ResponseEntity.ok(results.stream().limit(size).map(CompanyProfile::from).toList());
        }
        Pageable pageable = PageRequest.of(page, size);
        Page<Company> companyPage = companyRepository.findAll(pageable);
        return ResponseEntity.ok(Map.of(
                "companies", companyPage.map(CompanyProfile::from).getContent(),
                "totalPages", companyPage.getTotalPages(),
                "totalElements", companyPage.getTotalElements(),
                "currentPage", companyPage.getNumber()
        ));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getCompany(@PathVariable Long id) {
        return ResponseEntity.of(companyRepository.findById(id).map(CompanyProfile::from));
    }

    @GetMapping("/slug/{slug}")
    public ResponseEntity<CompanyProfile> getCompanyBySlug(@PathVariable String slug) {
        return ResponseEntity.of(companyRepository.findByCompanyIdentifier(slug).map(CompanyProfile::from));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCompany(@PathVariable Long id,
                                          @Valid @RequestBody CompanyUpdateRequest body,
                                          @AuthenticationPrincipal AccountPrincipal actor) {
        actor.requireWorkspaceAdmin(id);
        if (actor.userId() != null && (body.getAdminEmail() != null || body.getNewPassword() != null || body.getCurrentPassword() != null)) {
            throw new IllegalArgumentException("Manage email and password from your personal account");
        }
        try {
            Company company = companyService.updateCompany(id, body);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "company", Map.of(
                            "id", company.getId(),
                            "name", company.getCompanyName(),
                            "email", company.getAdminEmail() != null ? company.getAdminEmail() : "",
                            "description", company.getDescription() != null ? company.getDescription() : "",
                            "logo", company.getLogo() != null ? company.getLogo() : "",
                            "website", company.getWebsite() != null ? company.getWebsite() : "",
                            "category", company.getCategory() != null ? company.getCategory() : "",
                            "founded", company.getFounded() != null ? company.getFounded() : "",
                            "hq", company.getHq() != null ? company.getHq() : "",
                            "rating", company.getRating()
                    )
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{id}/dashboard")
    public ResponseEntity<?> getDashboard(@PathVariable Long id, @AuthenticationPrincipal AccountPrincipal actor) {
        actor.requireCompany(id);
        List<Feedback> feedbackList = feedbackRepository.findByCompanyId(id);
        List<Feature> featuresList = featureRepository.findByCompanyId(id);

        long openFeedback = feedbackList.stream().filter(f -> "Open".equals(f.getStatus())).count();
        long inProgressFeedback = feedbackList.stream().filter(f -> "In Progress".equals(f.getStatus())).count();
        long resolvedFeedback = feedbackList.stream().filter(f -> "Resolved".equals(f.getStatus())).count();

        long plannedFeatures = featuresList.stream().filter(f -> "PLANNED".equals(f.getStatus())).count();
        long inProgressFeatures = featuresList.stream().filter(f -> "IN_PROGRESS".equals(f.getStatus())).count();
        long completedFeatures = featuresList.stream().filter(f -> "COMPLETED".equals(f.getStatus()) || "RELEASED".equals(f.getStatus())).count();

        return ResponseEntity.ok(Map.of(
                "feedback", Map.of(
                        "total", feedbackList.size(),
                        "open", openFeedback,
                        "inProgress", inProgressFeedback,
                        "resolved", resolvedFeedback
                ),
                "features", Map.of(
                        "total", featuresList.size(),
                        "planned", plannedFeatures,
                        "inProgress", inProgressFeatures,
                        "completed", completedFeatures
                ),
                "recentFeedback", feedbackList.stream()
                        .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                        .limit(5)
                        .toList(),
                "recentFeatures", featuresList.stream()
                        .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                        .limit(5)
                        .toList()
        ));
    }

    @GetMapping("/{id}/features")
    public ResponseEntity<List<Feature>> getCompanyFeatures(@PathVariable Long id) {
        return ResponseEntity.ok(featureRepository.findByCompanyId(id));
    }

    public record CompanyProfile(Long id, String companyName, String companyIdentifier, String description, String logo,
                                 String website, String category, String founded, String hq, Double rating) {
        static CompanyProfile from(Company company) {
            return new CompanyProfile(company.getId(), company.getCompanyName(), company.getCompanyIdentifier(),
                    company.getDescription(), company.getLogo(), company.getWebsite(), company.getCategory(),
                    company.getFounded(), company.getHq(), company.getRating());
        }
    }
}
