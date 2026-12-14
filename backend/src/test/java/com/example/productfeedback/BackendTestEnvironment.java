package com.example.productfeedback;

import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import java.util.UUID;

abstract class BackendTestEnvironment {
    private static final String DATABASE = "jdbc:h2:mem:featureflow_tests_" + UUID.randomUUID();
    private static final String SIGNING_KEY = UUID.randomUUID().toString() + UUID.randomUUID();

    @DynamicPropertySource
    static void isolateServices(DynamicPropertyRegistry properties) {
        properties.add("spring.datasource.url", () -> DATABASE + ";DB_CLOSE_DELAY=-1");
        properties.add("spring.datasource.username", () -> "sa");
        properties.add("spring.datasource.password", () -> "");
        properties.add("jwt.secret", () -> SIGNING_KEY);
        properties.add("spring.mail.host", () -> "127.0.0.1");
        properties.add("spring.mail.port", () -> "1");
    }
}
