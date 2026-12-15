package com.example.productfeedback.repository;

import com.example.productfeedback.model.Notification;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
@Profile("!split-notifications")
public class NotificationRepository {
    private static final RowMapper<Notification> MAPPER = (row, number) -> {
        Notification notification = new Notification();
        notification.setId(row.getLong("id"));
        notification.setUserId(row.getObject("user_id", Long.class));
        notification.setPersonalAccount(row.getBoolean("personal_account"));
        notification.setType(row.getString("type"));
        notification.setTitle(row.getString("title"));
        notification.setMessage(row.getString("message"));
        notification.setFeatureId(row.getObject("feature_id", Long.class));
        notification.setRead(row.getBoolean("is_read"));
        notification.setCreatedAt(row.getObject("created_at", LocalDateTime.class));
        return notification;
    };
    private final JdbcTemplate database;

    public NotificationRepository(JdbcTemplate database) {
        this.database = database;
    }

    public Notification save(Notification notification) {
        var key = new GeneratedKeyHolder();
        database.update(connection -> {
            var insert = connection.prepareStatement("""
                    INSERT INTO notifications
                        (user_id, personal_account, type, title, message, feature_id, is_read, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """, new String[]{"id"});
            insert.setObject(1, notification.getUserId());
            insert.setBoolean(2, notification.belongsToPersonalAccount());
            insert.setString(3, notification.getType());
            insert.setString(4, notification.getTitle());
            insert.setString(5, notification.getMessage());
            insert.setObject(6, notification.getFeatureId());
            insert.setBoolean(7, notification.isRead());
            insert.setObject(8, notification.getCreatedAt());
            return insert;
        }, key);
        notification.setId(key.getKey().longValue());
        return notification;
    }

    public Optional<Notification> findById(Long id) {
        return database.query("SELECT * FROM notifications WHERE id = ?", MAPPER, id).stream().findFirst();
    }

    public List<Notification> findByUserIdAndPersonalAccountTrueOrderByCreatedAtDesc(Long userId) {
        return database.query("""
                SELECT * FROM notifications WHERE user_id = ? AND personal_account = TRUE
                ORDER BY created_at DESC, id DESC
                """, MAPPER, userId);
    }

    public long countByUserIdAndPersonalAccountTrueAndReadFalse(Long userId) {
        return database.queryForObject("""
                SELECT COUNT(*) FROM notifications
                WHERE user_id = ? AND personal_account = TRUE AND is_read = FALSE
                """, Long.class, userId);
    }

    public int markAsRead(Long id, Long userId) {
        return database.update("""
                UPDATE notifications SET is_read = TRUE
                WHERE id = ? AND user_id = ? AND personal_account = TRUE
                """, id, userId);
    }

    public void markUnreadAsRead(Long userId) {
        database.update("""
                UPDATE notifications SET is_read = TRUE
                WHERE user_id = ? AND personal_account = TRUE AND is_read = FALSE
                """, userId);
    }

    public void deleteByUserIdAndPersonalAccountTrue(Long userId) {
        database.update("DELETE FROM notifications WHERE user_id = ? AND personal_account = TRUE", userId);
    }
}
