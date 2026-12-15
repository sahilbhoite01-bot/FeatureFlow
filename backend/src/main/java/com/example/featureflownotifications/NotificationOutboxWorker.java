package com.example.featureflownotifications;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Component
class NotificationOutboxWorker {
    private static final long DELIVERY_LOCK = 5497754628743970630L;
    private final JdbcTemplate database;

    NotificationOutboxWorker(JdbcTemplate database) {
        this.database = database;
    }

    @Scheduled(fixedDelayString = "${featureflow.notifications.delivery-delay-ms:1000}")
    @Transactional
    public void deliver() {
        // One writer keeps notification IDs in commit order for streams on other instances.
        if (!Boolean.TRUE.equals(database.queryForObject("SELECT pg_try_advisory_xact_lock(?)",
                Boolean.class, DELIVERY_LOCK))) {
            return;
        }
        var events = database.query("""
                SELECT id, user_id, operation, type, title, message, feature_id, created_at
                FROM public.notification_outbox ORDER BY id LIMIT 250
                """, (row, index) -> new Event(row.getLong("id"), row.getLong("user_id"),
                row.getString("operation"), row.getString("type"), row.getString("title"),
                row.getString("message"), row.getObject("feature_id", Long.class),
                row.getObject("created_at", LocalDateTime.class)));
        for (Event event : events) {
            if ("DELETE_ACCOUNT".equals(event.operation())) {
                deleteAccount(event.userId());
            } else {
                database.update("""
                        INSERT INTO notifications (user_id, personal_account, type, title, message, feature_id, created_at)
                        SELECT ?, TRUE, ?, ?, ?, ?, ?
                        WHERE NOT EXISTS (SELECT 1 FROM deleted_accounts WHERE user_id = ?)
                        """, event.userId(), event.type(), event.title(), event.message(), event.featureId(),
                        event.createdAt(), event.userId());
            }
            // The write and its acknowledgement commit together, so retrying cannot create duplicates.
            database.update("DELETE FROM public.notification_outbox WHERE id = ?", event.id());
        }
    }

    private void deleteAccount(long userId) {
        // A previously started request can commit an older CREATE after this deletion is delivered.
        database.update("INSERT INTO deleted_accounts (user_id) VALUES (?) ON CONFLICT DO NOTHING", userId);
        database.update("DELETE FROM notifications WHERE user_id = ? AND personal_account = TRUE", userId);
    }

    private record Event(long id, long userId, String operation, String type, String title, String message,
                         Long featureId, LocalDateTime createdAt) {}
}
