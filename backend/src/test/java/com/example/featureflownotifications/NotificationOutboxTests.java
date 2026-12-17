package com.example.featureflownotifications;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;

@Testcontainers(disabledWithoutDocker = true)
class NotificationOutboxTests {
    @Container
    private static final PostgreSQLContainer POSTGRES = new PostgreSQLContainer("postgres:16-alpine");

    @Test
    void migratesExistingNotificationsAndRetriesDeliveryAfterRollback() {
        var core = new DriverManagerDataSource(POSTGRES.getJdbcUrl(), POSTGRES.getUsername(), POSTGRES.getPassword());
        var coreDatabase = new JdbcTemplate(core);
        Flyway.configure().dataSource(core).locations("classpath:db/postgresql", "classpath:db/common").load().migrate();
        var createdAt = LocalDateTime.of(2026, 1, 2, 3, 4);
        Long legacyId = coreDatabase.queryForObject("""
                INSERT INTO notifications (user_id, is_read, created_at, personal_account)
                VALUES (15, TRUE, ?, TRUE) RETURNING id
                """, Long.class, createdAt);

        Flyway.configure().dataSource(core)
                .locations("classpath:db/postgresql", "classpath:db/common", "classpath:db/notifications")
                .outOfOrder(true)
                .load().migrate();
        assertThat(coreDatabase.queryForMap("""
                SELECT user_id, is_read, created_at FROM featureflow_notifications.notifications WHERE id = ?
                """, legacyId)).containsEntry("user_id", 15L).containsEntry("is_read", true);
        assertThat(coreDatabase.queryForObject("""
                SELECT created_at FROM featureflow_notifications.notifications WHERE id = ?
                """, LocalDateTime.class, legacyId)).isEqualTo(createdAt);

        var serviceDataSource = new DriverManagerDataSource(
                POSTGRES.getJdbcUrl() + "&currentSchema=featureflow_notifications",
                POSTGRES.getUsername(), POSTGRES.getPassword());
        var serviceDatabase = new JdbcTemplate(serviceDataSource);
        var transactions = new TransactionTemplate(new JdbcTransactionManager(serviceDataSource));
        var worker = new NotificationOutboxWorker(serviceDatabase);
        String queue = """
                INSERT INTO public.notification_outbox (user_id, operation, type, created_at)
                VALUES (15, ?, 'RELEASE_PUBLISHED', ?)
                """;
        coreDatabase.update(queue, "CREATE", createdAt);
        transactions.executeWithoutResult(status -> {
            worker.deliver();
            status.setRollbackOnly();
        });
        assertThat(serviceDatabase.queryForObject("SELECT COUNT(*) FROM notifications", Long.class)).isEqualTo(1);
        assertThat(coreDatabase.queryForObject("SELECT COUNT(*) FROM notification_outbox", Long.class)).isEqualTo(1);
        transactions.executeWithoutResult(status -> worker.deliver());
        transactions.executeWithoutResult(status -> worker.deliver());
        Long newId = serviceDatabase.queryForObject(
                "SELECT id FROM notifications WHERE type = 'RELEASE_PUBLISHED'", Long.class);
        assertThat(newId).isGreaterThan(legacyId);
        assertThat(serviceDatabase.queryForObject("SELECT COUNT(*) FROM notifications", Long.class)).isEqualTo(2);

        coreDatabase.update(queue, "DELETE_ACCOUNT", createdAt);
        transactions.executeWithoutResult(status -> worker.deliver());
        coreDatabase.update(queue, "CREATE", createdAt);
        transactions.executeWithoutResult(status -> worker.deliver());
        assertThat(serviceDatabase.queryForObject("SELECT COUNT(*) FROM notifications", Long.class)).isZero();
        assertThat(coreDatabase.queryForObject("SELECT COUNT(*) FROM notification_outbox", Long.class)).isZero();
    }
}
