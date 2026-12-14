package com.example.productfeedback.controller;

import com.example.productfeedback.model.Feedback;
import com.example.productfeedback.model.Feature;
import com.example.productfeedback.dto.FeatureWriteRequest;
import com.example.productfeedback.security.AccountPrincipal;
import com.example.productfeedback.service.FeedbackService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {

    private final FeedbackService feedbackService;

    public FeedbackController(FeedbackService feedbackService) {
        this.feedbackService = feedbackService;
    }

    @GetMapping
    public List<Feedback> getAll(@RequestParam(required = false) Long companyId,
                                 @AuthenticationPrincipal AccountPrincipal actor) {
        Long workspace = actor.requireCompanyId();
        if (companyId != null) actor.requireCompany(companyId);
        return feedbackService.getAllFeedback(workspace);
    }

    @GetMapping("/{id}")
    public Feedback getById(@PathVariable Long id, @AuthenticationPrincipal AccountPrincipal actor) {
        return feedbackService.getById(id, actor.requireCompanyId());
    }

    @PostMapping
    public Feedback create(@Valid @RequestBody FeedbackInput input, @AuthenticationPrincipal AccountPrincipal actor) {
        if (actor.userId() == null) actor.requireCompany(input.companyId());
        return feedbackService.createFeedback(input.title(), input.description(), input.category(), input.companyId(), actor.userId());
    }

    @PatchMapping("/{id}/status")
    public Feedback updateStatus(@PathVariable Long id, @Valid @RequestBody StatusInput input,
                                 @AuthenticationPrincipal AccountPrincipal actor) {
        return feedbackService.updateStatus(id, input.status(), actor.requireFeedbackModerator());
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id, @AuthenticationPrincipal AccountPrincipal actor) {
        feedbackService.deleteFeedback(id, actor.requireFeedbackModerator());
        return Map.of("success", true, "message", "Feedback deleted");
    }

    @PostMapping("/{id}/promote")
    public Feature promote(@PathVariable Long id, @Valid @RequestBody FeatureWriteRequest input,
                           @AuthenticationPrincipal AccountPrincipal actor) {
        return feedbackService.promote(id, input, actor);
    }

    @PostMapping("/{id}/vote")
    public Map<String, Object> voteFeedback(@PathVariable Long id, @AuthenticationPrincipal AccountPrincipal actor) {
        return Map.of("success", true, "votes", feedbackService.voteFeedback(id, actor.requireFeedbackModerator()));
    }

    @PatchMapping("/batch")
    public Map<String, Object> batchUpdateStatus(@Valid @RequestBody BatchInput input,
                                                 @AuthenticationPrincipal AccountPrincipal actor) {
        int updated = feedbackService.batchUpdateStatus(input.ids(), input.status(), actor.requireFeedbackModerator());
        return Map.of("success", true, "updated", updated);
    }

    @GetMapping("/trends")
    public Map<String, Object> getTrends(@RequestParam Long companyId, @RequestParam(defaultValue = "weekly") String period,
                                         @AuthenticationPrincipal AccountPrincipal actor) {
        actor.requireCompany(companyId);
        return feedbackService.getFeedbackTrends(companyId, period);
    }

    @GetMapping("/search")
    public List<Feedback> search(@RequestParam String q, @AuthenticationPrincipal AccountPrincipal actor) {
        return feedbackService.search(q, actor.requireCompanyId());
    }

    public record FeedbackInput(
            @NotBlank @Size(max = 255) String title,
            @NotBlank @Size(max = 2000) String description,
            @Size(max = 255) String category,
            @NotNull @Positive Long companyId
    ) {}

    public record StatusInput(@NotBlank String status) {}

    public record BatchInput(@NotEmpty @Size(max = 100) List<@NotNull @Positive Long> ids, @NotBlank String status) {}
}
