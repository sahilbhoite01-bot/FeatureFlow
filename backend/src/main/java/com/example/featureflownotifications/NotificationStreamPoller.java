package com.example.featureflownotifications;

import com.example.productfeedback.service.NotificationStreamService;
import com.example.productfeedback.service.NotificationStreamService.NotificationCreated;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.HashMap;

@Component
class NotificationStreamPoller {
    private final JdbcTemplate database;
    private final NotificationStreamService streams;
    private long lastId;

    NotificationStreamPoller(JdbcTemplate database, NotificationStreamService streams) {
        this.database = database;
        this.streams = streams;
        // New connections reconcile the current inbox on their ready event.
        lastId = database.queryForObject("SELECT COALESCE(MAX(id), 0) FROM notifications", Long.class);
    }

    @Scheduled(fixedDelayString = "${featureflow.notifications.stream-delay-ms:1000}")
    public void publish() {
        var recent = database.query("""
                SELECT id, user_id FROM notifications
                WHERE id > ? AND personal_account = TRUE ORDER BY id LIMIT 500
                """, (row, index) -> new NotificationCreated(row.getLong("user_id"), row.getLong("id")), lastId);
        var latestByUser = new HashMap<Long, NotificationCreated>();
        for (NotificationCreated event : recent) {
            latestByUser.put(event.userId(), event);
        }
        latestByUser.values().forEach(streams::notifyUser);
        if (!recent.isEmpty()) {
            lastId = recent.getLast().notificationId();
        }
    }
}
