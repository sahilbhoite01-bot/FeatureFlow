package com.example.productfeedback.service;

import com.example.productfeedback.dto.CompanyUpdateRequest;
import com.example.productfeedback.model.Company;
import com.example.productfeedback.repository.CompanyRepository;
import com.example.productfeedback.repository.AuthSessionRepository;
import com.example.productfeedback.repository.FeatureRepository;
import com.example.productfeedback.repository.FeedbackRepository;
import com.example.productfeedback.repository.ReviewRepository;
import com.example.productfeedback.repository.VoteRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final FeatureRepository featureRepository;
    private final FeedbackRepository feedbackRepository;
    private final ReviewRepository reviewRepository;
    private final VoteRepository voteRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthSessionRepository sessions;

    public CompanyService(CompanyRepository companyRepository,
                          FeatureRepository featureRepository,
                          FeedbackRepository feedbackRepository,
                          ReviewRepository reviewRepository,
                          VoteRepository voteRepository,
                          PasswordEncoder passwordEncoder, AuthSessionRepository sessions) {
        this.companyRepository = companyRepository;
        this.featureRepository = featureRepository;
        this.feedbackRepository = feedbackRepository;
        this.reviewRepository = reviewRepository;
        this.voteRepository = voteRepository;
        this.passwordEncoder = passwordEncoder;
        this.sessions = sessions;
    }

    @Transactional
    public Company register(String companyName, String companyIdentifier,
                            String adminEmail, String password) {

        if (companyRepository.findByCompanyIdentifier(companyIdentifier).isPresent()) {
            throw new IllegalArgumentException("Company ID already exists");
        }
        if (companyRepository.findByAdminEmail(adminEmail).isPresent()) {
            throw new IllegalArgumentException("Admin email already registered");
        }

        Company company = new Company();
        company.setCompanyName(companyName);
        company.setCompanyIdentifier(companyIdentifier);
        company.setAdminEmail(adminEmail);
        company.setPassword(passwordEncoder.encode(password));

        return companyRepository.save(company);
    }

    @Transactional
    public Company updateCompany(Long id, CompanyUpdateRequest req) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Company not found"));

        if (req.getCompanyName() != null) company.setCompanyName(req.getCompanyName());

        if (req.getAdminEmail() != null && !req.getAdminEmail().equals(company.getAdminEmail())) {
            if (companyRepository.findByAdminEmail(req.getAdminEmail()).isPresent()) {
                throw new IllegalArgumentException("Email already in use");
            }
            company.setAdminEmail(req.getAdminEmail());
        }

        if (req.getCurrentPassword() != null && req.getNewPassword() != null) {
            if (!passwordEncoder.matches(req.getCurrentPassword(), company.getPassword())) {
                throw new IllegalArgumentException("Current password is incorrect");
            }
            company.setPassword(passwordEncoder.encode(req.getNewPassword()));
            sessions.revokeByCompanyId(id);
        }

        if (req.getDescription() != null) company.setDescription(req.getDescription());
        if (req.getLogo() != null) company.setLogo(publicUrl(req.getLogo()));
        if (req.getWebsite() != null) company.setWebsite(publicUrl(req.getWebsite()));
        if (req.getCategory() != null) company.setCategory(req.getCategory());
        if (req.getFounded() != null) company.setFounded(req.getFounded());
        if (req.getHq() != null) company.setHq(req.getHq());

        return companyRepository.save(company);
    }

    private String publicUrl(String candidate) {
        String value = candidate.strip();
        if (value.isEmpty()) return value;
        java.net.URI uri = java.net.URI.create(value);
        if (uri.getHost() == null || uri.getUserInfo() != null
                || !("https".equalsIgnoreCase(uri.getScheme()) || "http".equalsIgnoreCase(uri.getScheme()))) {
            throw new IllegalArgumentException("Enter an HTTP or HTTPS URL");
        }
        return value;
    }

    public Company login(String email, String password) {
        Company company = companyRepository.findByAdminEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        if (!passwordEncoder.matches(password, company.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        return company;
    }

    @Transactional
    public void deleteCompany(Long id) {
        if (!companyRepository.existsById(id)) {
            throw new IllegalArgumentException("Company not found");
        }
        featureRepository.findByCompanyId(id).forEach(f -> {
            voteRepository.deleteByFeatureId(f.getId());
            featureRepository.delete(f);
        });
        feedbackRepository.findByCompanyId(id).forEach(feedbackRepository::delete);
        reviewRepository.findByCompanyId(id).forEach(reviewRepository::delete);
        sessions.revokeByCompanyId(id);
        companyRepository.deleteById(id);
    }
}
