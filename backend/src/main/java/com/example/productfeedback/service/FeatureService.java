package com.example.productfeedback.service;

import com.example.productfeedback.model.Feature;
import com.example.productfeedback.model.Feedback;
import com.example.productfeedback.model.FeatureSubscription;
import com.example.productfeedback.model.Notification;
import com.example.productfeedback.model.User;
import com.example.productfeedback.model.Vote;
import com.example.productfeedback.dto.FeatureWriteRequest;
import com.example.productfeedback.security.AccountPrincipal;
import com.example.productfeedback.repository.CompanyRepository;
import com.example.productfeedback.repository.FeedbackRepository;
import com.example.productfeedback.repository.FeatureRepository;
import com.example.productfeedback.repository.FeatureSubscriptionRepository;
import com.example.productfeedback.repository.UserRepository;
import com.example.productfeedback.repository.VoteRepository;

import com.example.productfeedback.repository.FeatureSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class FeatureService {

    private final FeatureRepository featureRepository;
    private final VoteRepository voteRepository;
    private final FeatureSubscriptionRepository subscriptionRepository;
    private final NotificationPublisher notifications;
    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final FeedbackRepository feedbackRepository;
    private static final Set<String> PRIORITIES = Set.of("P0", "P1", "P2", "P3");
    private static final Map<String, Set<String>> TRANSITIONS = Map.of(
            "PENDING", Set.of("UNDER_REVIEW", "PLANNED", "REJECTED", "ARCHIVED"),
            "UNDER_REVIEW", Set.of("PENDING", "PLANNED", "REJECTED", "DUPLICATE", "ARCHIVED"),
            "PLANNED", Set.of("UNDER_REVIEW", "IN_PROGRESS", "ARCHIVED"),
            "IN_PROGRESS", Set.of("PLANNED", "TESTING", "COMPLETED"),
            "TESTING", Set.of("IN_PROGRESS", "COMPLETED"),
            "COMPLETED", Set.of("IN_PROGRESS", "RELEASED"),
            "RELEASED", Set.of("ARCHIVED"),
            "REJECTED", Set.of("UNDER_REVIEW", "ARCHIVED"),
            "DUPLICATE", Set.of("UNDER_REVIEW", "ARCHIVED"));

    public FeatureService(FeatureRepository featureRepository,
                          VoteRepository voteRepository,
                          FeatureSubscriptionRepository subscriptionRepository,
                          NotificationPublisher notifications,
                          UserRepository userRepository, CompanyRepository companyRepository, FeedbackRepository feedbackRepository) {
        this.featureRepository = featureRepository;
        this.voteRepository = voteRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.notifications = notifications;
        this.userRepository = userRepository;
        this.companyRepository = companyRepository;
        this.feedbackRepository = feedbackRepository;
    }

    @Transactional
    public Feature createFeature(FeatureWriteRequest input, AccountPrincipal actor) {
        if (input.title() == null || input.title().isBlank() || input.description() == null || input.description().isBlank()) {
            throw new IllegalArgumentException("Title and description are required");
        }
        Long companyId = input.companyId() != null ? input.companyId() : actor.companyId();
        if (companyId == null) {
            throw new IllegalArgumentException("A company is required");
        }
        if (!companyRepository.existsById(companyId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Company not found");
        }
        if (actor.userId() == null) {
            actor.requireCompany(companyId);
        }
        Feature feature = new Feature();
        feature.setCompanyId(companyId);
        feature.setUserId(actor.userId());
        feature.setPersonalAuthor(actor.userId() != null);
        boolean canManage = actor.canManageRoadmap(companyId) || actor.isPlatformOperator();
        applyFields(feature, input, canManage);
        if (input.status() != null && canManage) {
            feature.setStatus(acceptedValue(input.status(), Set.of("PENDING", "PLANNED"), "initial status"));
        }
        Feature created = featureRepository.save(feature);
        if (!canManage && actor.userId() != null) {
            Feedback feedback = new Feedback();
            feedback.setTitle(created.getTitle());
            feedback.setDescription(created.getDescription());
            feedback.setCategory(created.getCategory());
            feedback.setCompanyId(companyId);
            feedback.setUserId(actor.userId());
            feedback.setFeatureId(created.getId());
            feedback.setStatus("Open");
            feedback.setCreatedAt(created.getCreatedAt());
            feedbackRepository.save(feedback);
        }
        return created;
    }

    @Transactional
    public Feature updateFeature(Long id, FeatureWriteRequest input, AccountPrincipal actor) {
        Feature feature = lockedFeature(id);
        requireEditor(feature, actor);
        if (input.companyId() != null && !Objects.equals(feature.getCompanyId(), input.companyId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "A feature cannot be moved to another workspace");
        }
        applyFields(feature, input, actor.canManageRoadmap(feature.getCompanyId()) || actor.isPlatformOperator());
        return featureRepository.save(feature);
    }

    @Transactional
    public void deleteFeature(Long id, AccountPrincipal actor) {
        Feature feature = lockedFeature(id);
        requireEditor(feature, actor);
        voteRepository.deleteByFeatureId(id);
        featureRepository.delete(feature);
    }

    private void requireEditor(Feature feature, AccountPrincipal actor) {
        boolean author = actor.userId() != null && feature.isPersonalAuthor() && Objects.equals(feature.getUserId(), actor.userId());
        if (!actor.canManageRoadmap(feature.getCompanyId()) && !actor.isPlatformOperator() && !author) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Feature access denied");
        }
    }

    private Feature requireModerator(Long id, AccountPrincipal actor) {
        Feature feature = lockedFeature(id);
        if (!actor.isPlatformOperator() && !actor.canManageRoadmap(feature.getCompanyId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Roadmap management access is required");
        }
        return feature;
    }

    private Feature lockedFeature(Long id) {
        return featureRepository.findForUpdateById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Feature not found"));
    }

    private void applyFields(Feature feature, FeatureWriteRequest input, boolean moderator) {
        if (input.title() != null) {
            if (input.title().isBlank()) throw new IllegalArgumentException("Title is required");
            feature.setTitle(input.title().strip());
        }
        if (input.description() != null) {
            if (input.description().isBlank()) throw new IllegalArgumentException("Description is required");
            feature.setDescription(input.description());
        }
        if (input.category() != null) feature.setCategory(input.category());
        if (moderator) {
            if (input.priority() != null) feature.setPriority(acceptedValue(input.priority(), PRIORITIES, "priority"));
            if (input.targetDate() != null) feature.setTargetDate(input.targetDate());
            if (input.progress() != null) feature.setProgress(input.progress());
        }
    }

    private String acceptedValue(String value, Set<String> allowed, String field) {
        if (value == null || !allowed.contains(value)) {
            throw new IllegalArgumentException("Invalid " + field);
        }
        return value;
    }

    @Transactional
    public void adminDeleteFeature(Long id) {
        if (!featureRepository.existsById(id)) {
            throw new IllegalArgumentException("Feature not found");
        }
        voteRepository.deleteByFeatureId(id);
        featureRepository.deleteById(id);
    }

    public Feature getFeatureById(Long id) {
        return featureRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Feature not found"));
    }

    public List<Feature> getAllFeatures() {
        return featureRepository.findAll();
    }

    public List<Feature> getFilteredFeatures(Long companyId, String category, String search, String sort, String priority, String status, int page, int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw new IllegalArgumentException("Page must be nonnegative and size must be between 1 and 100");
        }
        Specification<Feature> spec = Specification
                .where(FeatureSpecification.hasCompanyId(companyId))
                .and(FeatureSpecification.hasCategory(category))
                .and(FeatureSpecification.hasStatus(status))
                .and(FeatureSpecification.hasPriority(priority))
                .and(FeatureSpecification.titleOrDescriptionContains(search))
                .and(FeatureSpecification.orderBy(sort));

        String sortField = switch (sort) {
            case "votes" -> "votes";
            case "date" -> "createdAt";
            case "progress" -> "progress";
            default -> "id";
        };
        Sort order = Sort.by(Sort.Direction.DESC, sortField);
        if (!"id".equals(sortField)) order = order.and(Sort.by(Sort.Direction.DESC, "id"));
        Pageable pageable = PageRequest.of(page, size, order);
        return featureRepository.findAll(spec, pageable).getContent();
    }

    @Transactional
    public int voteFeature(Long featureId, Long userId) {
        Feature feature = lockedFeature(featureId);
        if (voteRepository.findByUserIdAndFeatureId(userId, featureId).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You already voted for this feature");
        }

        voteRepository.save(new Vote(userId, featureId));

        long totalVotes = voteRepository.countByFeatureId(featureId);
        feature.setVotes((int) totalVotes);
        featureRepository.save(feature);

        return (int) totalVotes;
    }

    @Transactional
    public Feature updateStatus(Long id, String status, AccountPrincipal actor) {
        Feature feature = requireModerator(id, actor);
        if ("RELEASED".equals(status)) throw new IllegalArgumentException("Publish release notes from the workspace dashboard");
        return transition(feature, status);
    }

    @Transactional
    public Feature publishRelease(Long id, String notes, AccountPrincipal actor) {
        Feature feature = requireModerator(id, actor);
        if (!"COMPLETED".equals(feature.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Complete the roadmap item before publishing it");
        }
        feature.setReleaseNotes(notes.strip());
        feature.setReleasedAt(Instant.now());
        return transition(feature, "RELEASED");
    }

    private Feature transition(Feature feature, String status) {
        String oldStatus = Objects.requireNonNullElse(feature.getStatus(), "PENDING");
        if (oldStatus.equals(status)) return feature;
        if (!TRANSITIONS.getOrDefault(oldStatus, Set.of()).contains(status)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "The requested status change is not allowed");
        }
        Long id = feature.getId();
        feature.setStatus(status);
        feature = featureRepository.save(feature);

        List<FeatureSubscription> subscribers = subscriptionRepository.findByFeatureIdAndPersonalAccountTrue(id);
        for (FeatureSubscription sub : subscribers) {
            Notification notif = new Notification(
                    sub.getUserId(),
                    "RELEASED".equals(status) ? "RELEASE_PUBLISHED" : "STATUS_CHANGE",
                    "RELEASED".equals(status) ? "Feature released" : "Feature status updated",
                    "Feature status changed from " + oldStatus + " to " + status,
                    id
            );
            notifications.create(notif);
        }

        return feature;
    }

    @Transactional
    public Feature updatePriority(Long id, String priority, AccountPrincipal actor) {
        Feature feature = requireModerator(id, actor);
        feature.setPriority(acceptedValue(priority, PRIORITIES, "priority"));
        return featureRepository.save(feature);
    }

    @Transactional
    public Feature updateProgress(Long id, int progress, AccountPrincipal actor) {
        Feature feature = requireModerator(id, actor);
        if (progress < 0 || progress > 100) throw new IllegalArgumentException("Progress must be between 0 and 100");
        feature.setProgress(progress);
        return featureRepository.save(feature);
    }

    @Transactional
    public String subscribe(Long featureId, Long userId) {
        if (subscriptionRepository.existsByUserIdAndFeatureIdAndPersonalAccountTrue(userId, featureId)) {
            throw new RuntimeException("Already subscribed");
        }
        subscriptionRepository.save(new FeatureSubscription(userId, featureId));
        Feature feature = featureRepository.findById(featureId)
                .orElseThrow(() -> new RuntimeException("Feature not found"));
        feature.setSubscriberCount((int) subscriptionRepository.countByFeatureIdAndPersonalAccountTrue(featureId));
        featureRepository.save(feature);
        return "Subscribed successfully";
    }

    @Transactional
    public String unsubscribe(Long featureId, Long userId) {
        FeatureSubscription sub = subscriptionRepository.findByUserIdAndFeatureIdAndPersonalAccountTrue(userId, featureId)
                .orElseThrow(() -> new RuntimeException("Not subscribed"));
        subscriptionRepository.delete(sub);
        Feature feature = featureRepository.findById(featureId)
                .orElseThrow(() -> new RuntimeException("Feature not found"));
        feature.setSubscriberCount((int) subscriptionRepository.countByFeatureIdAndPersonalAccountTrue(featureId));
        featureRepository.save(feature);
        return "Unsubscribed successfully";
    }

    public List<Long> getSubscribedFeatureIds(Long userId) {
        return subscriptionRepository.findByUserIdAndPersonalAccountTrue(userId).stream()
                .map(FeatureSubscription::getFeatureId)
                .collect(Collectors.toList());
    }

    public List<Feature> getSubscribedFeatures(Long userId) {
        List<Long> ids = getSubscribedFeatureIds(userId);
        return featureRepository.findAllById(ids);
    }

    public List<Feature> getChangelog(Long companyId) {
        List<Feature> features;
        if (companyId != null) {
            features = featureRepository.findByCompanyId(companyId);
        } else {
            features = featureRepository.findAll();
        }
        return features.stream()
                .filter(f -> f.getReleasedAt() != null || "RELEASED".equals(f.getStatus()))
                .sorted(java.util.Comparator.comparing(this::publicationTime).reversed())
                .collect(Collectors.toList());
    }

    private Instant publicationTime(Feature feature) {
        if (feature.getReleasedAt() != null) return feature.getReleasedAt();
        return feature.getCreatedAt() == null ? Instant.EPOCH : feature.getCreatedAt().toInstant(ZoneOffset.UTC);
    }

    public Map<Long, List<Map<String, Object>>> getVotersForFeatures(List<Long> featureIds) {
        List<Vote> votes = voteRepository.findByFeatureIdIn(featureIds);
        Map<Long, List<Map<String, Object>>> result = new HashMap<>();

        for (Vote vote : votes) {
            Long fid = vote.getFeatureId();
            result.putIfAbsent(fid, new ArrayList<>());
            Map<String, Object> voter = new HashMap<>();
            voter.put("userId", vote.getUserId());
            userRepository.findById(vote.getUserId()).ifPresent(u -> {
                voter.put("name", u.getName());
            });
            result.get(fid).add(voter);
        }

        return result;
    }
}
