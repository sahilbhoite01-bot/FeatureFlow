package com.example.productfeedback;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("postgresql")
@Testcontainers(disabledWithoutDocker = true)
class PostgresMigrationTests {
    @Container
    private static final PostgreSQLContainer POSTGRES = new PostgreSQLContainer("postgres:16-alpine")
            .withPassword(UUID.randomUUID().toString());

    @DynamicPropertySource
    static void postgresProperties(DynamicPropertyRegistry properties) {
        properties.add("spring.datasource.url", POSTGRES::getJdbcUrl);
        properties.add("spring.datasource.username", POSTGRES::getUsername);
        properties.add("spring.datasource.password", POSTGRES::getPassword);
        properties.add("jwt.secret", () -> UUID.randomUUID().toString() + UUID.randomUUID());
        properties.add("spring.mail.host", () -> "127.0.0.1");
        properties.add("spring.mail.port", () -> "1");
    }

    @Autowired Flyway flyway;
    @Autowired JdbcTemplate database;

    @Test
    void appliesMigrationsAndValidatesThePostgresSchema() {
        flyway.validate();
        assertThat(flyway.info().pending()).isEmpty();
        assertThat(database.queryForObject("select count(*) from workspace_memberships", Long.class)).isZero();
        assertThat(database.queryForObject("select count(*) from auth_sessions", Long.class)).isZero();
        assertThat(database.queryForObject("select count(*) from users", Long.class)).isZero();
    }
}
