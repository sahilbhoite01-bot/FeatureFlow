package com.example.productfeedback.service;

import com.example.productfeedback.model.Comment;
import com.example.productfeedback.model.Feature;
import com.example.productfeedback.model.FeatureSubscription;
import com.example.productfeedback.model.Notification;
import com.example.productfeedback.repository.CommentRepository;
import com.example.productfeedback.repository.FeatureRepository;
import com.example.productfeedback.repository.FeatureSubscriptionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final FeatureRepository featureRepository;
    private final FeatureSubscriptionRepository subscriptionRepository;
    private final NotificationPublisher notifications;

    public CommentService(CommentRepository commentRepository,
                          FeatureRepository featureRepository,
                          FeatureSubscriptionRepository subscriptionRepository,
                          NotificationPublisher notifications) {
        this.commentRepository = commentRepository;
        this.featureRepository = featureRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.notifications = notifications;
    }

    @Transactional
    public Comment addComment(Long featureId, Long userId, String userEmail, String userName, String content) {
        Feature feature = featureRepository.findById(featureId)
                .orElseThrow(() -> new RuntimeException("Feature not found"));

        Comment comment = new Comment(featureId, userId, userEmail, userName, content);
        comment = commentRepository.save(comment);

        feature.setCommentCount((int) commentRepository.countByFeatureId(featureId));
        featureRepository.save(feature);

        List<FeatureSubscription> subscribers = subscriptionRepository.findByFeatureIdAndPersonalAccountTrue(featureId);
        for (FeatureSubscription sub : subscribers) {
            if (!sub.getUserId().equals(userId)) {
                Notification notif = new Notification(
                        sub.getUserId(),
                        "COMMENT",
                        "New comment",
                        "A feature you follow has a new comment",
                        featureId
                );
                notifications.create(notif);
            }
        }

        return comment;
    }

    public List<Comment> getComments(Long featureId) {
        return commentRepository.findByFeatureIdOrderByCreatedAtAsc(featureId);
    }

    @Transactional
    public Comment updateComment(Long commentId, Long userId, String email, String content) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));
        if (!Objects.equals(comment.getUserId(), userId) || !Objects.equals(comment.getUserEmail(), email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Comment access denied");
        }
        comment.setContent(content);
        return commentRepository.save(comment);
    }

    @Transactional
    public void deleteComment(Long commentId, Long userId, String email) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));
        if (!Objects.equals(comment.getUserId(), userId) || !Objects.equals(comment.getUserEmail(), email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Comment access denied");
        }
        commentRepository.delete(comment);

        Feature feature = featureRepository.findById(comment.getFeatureId())
                .orElse(null);
        if (feature != null) {
            feature.setCommentCount((int) commentRepository.countByFeatureId(comment.getFeatureId()));
            featureRepository.save(feature);
        }
    }
}
