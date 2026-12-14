package com.example.productfeedback.service;

import com.example.productfeedback.model.Feedback;
import com.example.productfeedback.model.Feature;
import com.example.productfeedback.dto.FeatureWriteRequest;
import com.example.productfeedback.security.AccountPrincipal;
import com.example.productfeedback.repository.FeedbackRepository;
import com.example.productfeedback.repository.CompanyRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class FeedbackService {

    private final FeedbackRepository feedbackRepository;
    private final CompanyRepository companyRepository;
    private final FeatureService features;
    private static final Set<String> STATUSES = Set.of("Open", "In Progress", "Resolved");

    public FeedbackService(FeedbackRepository feedbackRepository, CompanyRepository companyRepository, FeatureService features) {
        this.feedbackRepository = feedbackRepository;
        this.companyRepository = companyRepository;
        this.features = features;
    }

    public List<Feedback> getAllFeedback(Long companyId) {
        if (companyId != null) {
            return feedbackRepository.findByCompanyId(companyId);
        }
        return feedbackRepository.findAll();
    }

    public Feedback getById(Long id, Long companyId) {
        return feedbackRepository.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Feedback not found"));
    }

    @Transactional
    public Feature promote(Long id, FeatureWriteRequest input, AccountPrincipal actor) {
        Long workspace = actor.requireCompanyId();
        if (!actor.canManageRoadmap(workspace)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Roadmap management access is required");
        }
        Feedback feedback = feedbackRepository.findForUpdateByIdAndCompanyId(id, workspace)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Feedback not found"));
        if (feedback.getPromotedAt() != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Feedback has already been promoted");
        }
        FeatureWriteRequest roadmap = new FeatureWriteRequest(input.title() == null ? feedback.getTitle() : input.title(),
                input.description() == null ? feedback.getDescription() : input.description(),
                input.category() == null ? feedback.getCategory() : input.category(), input.priority(), "PLANNED",
                workspace, input.targetDate(), input.progress());
        Feature feature;
        if (feedback.getFeatureId() == null) {
            feature = features.createFeature(roadmap, actor);
        } else {
            features.updateFeature(feedback.getFeatureId(), roadmap, actor);
            feature = features.updateStatus(feedback.getFeatureId(), "PLANNED", actor);
        }
        feedback.setFeatureId(feature.getId());
        feedback.setPromotedAt(java.time.Instant.now());
        feedback.setStatus("In Progress");
        return feature;
    }

    @Transactional
    public Feedback createFeedback(String title, String description, String category, Long companyId, Long userId) {
        if (!companyRepository.existsById(companyId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Company not found");
        }
        Feedback feedback = new Feedback();
        feedback.setTitle(title.strip());
        feedback.setDescription(description);
        feedback.setCategory(category);
        feedback.setCompanyId(companyId);
        feedback.setUserId(userId);
        feedback.setCreatedAt(LocalDateTime.now());
        feedback.setStatus("Open");
        return feedbackRepository.save(feedback);
    }

    @Transactional
    public Feedback updateStatus(Long id, String status, Long companyId) {
        Feedback feedback = getById(id, companyId);
        validateStatus(status);
        feedback.setStatus(status);
        return feedbackRepository.save(feedback);
    }

    @Transactional
    public int voteFeedback(Long id, Long companyId) {
        Feedback feedback = getById(id, companyId);
        feedback.setVotes(feedback.getVotes() + 1);
        feedbackRepository.save(feedback);
        return feedback.getVotes();
    }

    @Transactional
    public void deleteFeedback(Long id, Long companyId) {
        Feedback feedback = getById(id, companyId);
        feedbackRepository.delete(feedback);
    }

    @Transactional
    public int batchUpdateStatus(List<Long> ids, String status, Long companyId) {
        validateStatus(status);
        List<Long> distinctIds = ids.stream().distinct().toList();
        if (feedbackRepository.countByCompanyIdAndIdIn(companyId, distinctIds) != distinctIds.size()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "One or more feedback items were not found");
        }
        int updated = feedbackRepository.batchUpdateStatus(distinctIds, status, companyId);
        if (updated != distinctIds.size()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Feedback changed during the update");
        }
        return updated;
    }

    private void validateStatus(String status) {
        if (!STATUSES.contains(status)) {
            throw new IllegalArgumentException("Invalid feedback status");
        }
    }

    public Map<String, Object> getFeedbackTrends(Long companyId, String period) {
        List<Feedback> all = getAllFeedback(companyId);
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime start = "weekly".equals(period) ? now.minusWeeks(12) : now.minusDays(30);

        Map<LocalDate, Long> trends = all.stream()
                .filter(f -> f.getCreatedAt() != null && f.getCreatedAt().isAfter(start))
                .collect(Collectors.groupingBy(
                        f -> f.getCreatedAt().toLocalDate(),
                        LinkedHashMap::new,
                        Collectors.counting()
                ));

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("trends", trends);
        result.put("period", period);
        result.put("total", all.size());
        return result;
    }

    public List<Feedback> search(String query, Long companyId) {
        String lower = query.toLowerCase(Locale.ROOT);
        return feedbackRepository.findByCompanyId(companyId).stream()
                .filter(f -> (f.getTitle() != null && f.getTitle().toLowerCase(Locale.ROOT).contains(lower)) ||
                             (f.getDescription() != null && f.getDescription().toLowerCase(Locale.ROOT).contains(lower)))
                .collect(Collectors.toList());
    }
}
