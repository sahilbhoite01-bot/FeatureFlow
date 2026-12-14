package com.example.productfeedback.controller;

import com.example.productfeedback.dto.FeatureWriteRequest;
import com.example.productfeedback.model.Comment;
import com.example.productfeedback.model.Feature;
import com.example.productfeedback.security.AccountPrincipal;
import com.example.productfeedback.service.CommentService;
import com.example.productfeedback.service.FeatureService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/features")
public class FeatureController {

    private final FeatureService featureService;
    private final CommentService commentService;

    public FeatureController(FeatureService featureService, CommentService commentService) {
        this.featureService = featureService;
        this.commentService = commentService;
    }

    @PostMapping
    public Feature createFeature(@Valid @RequestBody FeatureWriteRequest input,
                                 @AuthenticationPrincipal AccountPrincipal actor) {
        return featureService.createFeature(input, actor);
    }

    @GetMapping
    public List<Feature> getFeatures(
            @RequestParam(required = false) Long companyId,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "latest") String sort,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return featureService.getFilteredFeatures(companyId, category, search, sort, priority, status, page, size);
    }

    @GetMapping("/{id}")
    public Feature getFeature(@PathVariable Long id) {
        return featureService.getFeatureById(id);
    }

    @PutMapping("/{id}")
    public Feature updateFeature(@PathVariable Long id, @Valid @RequestBody FeatureWriteRequest input,
                                 @AuthenticationPrincipal AccountPrincipal actor) {
        return featureService.updateFeature(id, input, actor);
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> deleteFeature(@PathVariable Long id, @AuthenticationPrincipal AccountPrincipal actor) {
        featureService.deleteFeature(id, actor);
        return Map.of("success", true, "message", "Feature deleted");
    }

    @PostMapping("/{id}/vote")
    public Map<String, Object> voteFeature(@PathVariable Long id, @AuthenticationPrincipal AccountPrincipal actor) {
        return Map.of("success", true, "votes", featureService.voteFeature(id, actor.requireUserId()));
    }

    @PutMapping("/{id}/status")
    public Feature updateStatus(@PathVariable Long id, @RequestParam String status,
                                @AuthenticationPrincipal AccountPrincipal actor) {
        return featureService.updateStatus(id, status, actor);
    }

    @PutMapping("/{id}/priority")
    public Feature updatePriority(@PathVariable Long id, @RequestParam String priority,
                                  @AuthenticationPrincipal AccountPrincipal actor) {
        return featureService.updatePriority(id, priority, actor);
    }

    @PutMapping("/{id}/progress")
    public Feature updateProgress(@PathVariable Long id, @RequestParam int progress,
                                  @AuthenticationPrincipal AccountPrincipal actor) {
        return featureService.updateProgress(id, progress, actor);
    }

    @PostMapping("/{id}/release")
    public Feature publishRelease(@PathVariable Long id, @Valid @RequestBody ReleaseInput input,
                                  @AuthenticationPrincipal AccountPrincipal actor) {
        return featureService.publishRelease(id, input.notes(), actor);
    }

    @PostMapping("/{id}/subscribe")
    public Map<String, Object> subscribe(@PathVariable Long id, @AuthenticationPrincipal AccountPrincipal actor) {
        return Map.of("success", true, "message", featureService.subscribe(id, actor.requireUserId()));
    }

    @DeleteMapping("/{id}/subscribe")
    public Map<String, Object> unsubscribe(@PathVariable Long id, @AuthenticationPrincipal AccountPrincipal actor) {
        return Map.of("success", true, "message", featureService.unsubscribe(id, actor.requireUserId()));
    }

    @GetMapping("/subscribed")
    public List<Feature> getSubscribedFeatures(@AuthenticationPrincipal AccountPrincipal actor) {
        return featureService.getSubscribedFeatures(actor.requireUserId());
    }

    @GetMapping("/subscribed/ids")
    public List<Long> getSubscribedIds(@AuthenticationPrincipal AccountPrincipal actor) {
        return featureService.getSubscribedFeatureIds(actor.requireUserId());
    }

    @GetMapping("/changelog")
    public List<Feature> getChangelog(@RequestParam(required = false) Long companyId) {
        return featureService.getChangelog(companyId);
    }

    @GetMapping("/voters")
    public Map<Long, List<Map<String, Object>>> getVoters(@RequestParam List<Long> featureIds) {
        if (featureIds.size() > 100) {
            throw new IllegalArgumentException("At most 100 feature IDs are allowed");
        }
        return featureService.getVotersForFeatures(featureIds);
    }

    @PostMapping("/{id}/comments")
    public Comment addComment(@PathVariable Long id, @Valid @RequestBody CommentInput input,
                              @AuthenticationPrincipal AccountPrincipal actor) {
        return commentService.addComment(id, actor.requireUserId(), actor.email(), actor.name(), input.content());
    }

    @GetMapping("/{id}/comments")
    public List<Comment> getComments(@PathVariable Long id) {
        return commentService.getComments(id);
    }

    @PutMapping("/comments/{commentId}")
    public Comment updateComment(@PathVariable Long commentId, @Valid @RequestBody CommentInput input,
                                 @AuthenticationPrincipal AccountPrincipal actor) {
        return commentService.updateComment(commentId, actor.requireUserId(), actor.email(), input.content());
    }

    @DeleteMapping("/comments/{commentId}")
    public Map<String, Object> deleteComment(@PathVariable Long commentId, @AuthenticationPrincipal AccountPrincipal actor) {
        commentService.deleteComment(commentId, actor.requireUserId(), actor.email());
        return Map.of("success", true, "message", "Comment deleted");
    }

    public record CommentInput(@NotBlank @Size(max = 2000) String content) {}
    public record ReleaseInput(@NotBlank @Size(max = 4000) String notes) {}
}
