package com.example.productfeedback.service;

import com.example.productfeedback.model.Notification;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
@Profile("split-notifications")
@Transactional(propagation = Propagation.MANDATORY)
public class OutboxNotificationPublisher implements NotificationPublisher {
    private final JdbcTemplate database;

    public OutboxNotificationPublisher(JdbcTemplate database) {
        this.database = database;
    }

    @Override
    public void create(Notification notification) {
        database.update("""
                INSERT INTO public.notification_outbox
                    (user_id, operation, type, title, message, feature_id, created_at)
                VALUES (?, 'CREATE', ?, ?, ?, ?, ?)
                """, notification.getUserId(), notification.getType(), notification.getTitle(),
                notification.getMessage(), notification.getFeatureId(), notification.getCreatedAt());
    }

    @Override
    public void deleteAccountNotifications(Long userId) {
        database.update("""
                INSERT INTO public.notification_outbox (user_id, operation, created_at)
                VALUES (?, 'DELETE_ACCOUNT', LOCALTIMESTAMP)
                """, userId);
    }
}
