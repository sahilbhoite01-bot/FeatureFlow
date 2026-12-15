package com.example.productfeedback;

import com.example.featureflownotifications.NotificationsApplication;
import com.example.productfeedback.security.NotificationSession;
import com.example.productfeedback.service.SessionService;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Profile;

@SpringBootApplication(exclude = { UserDetailsServiceAutoConfiguration.class })
@EnableScheduling
public class ProductFeedbackApplication {
    public static void main(String[] args) {
        if ("notifications".equals(System.getenv("FEATUREFLOW_MODE"))) {
            NotificationsApplication.run(args);
        } else {
            SpringApplication.run(ProductFeedbackApplication.class, args);
        }
    }

    @Bean
    @Profile("!split-notifications")
    NotificationSession notificationSession(SessionService sessions) {
        return (actor, authorization) -> sessions.isActive(actor);
    }
}
