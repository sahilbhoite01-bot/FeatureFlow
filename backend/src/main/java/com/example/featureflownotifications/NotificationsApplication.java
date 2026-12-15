package com.example.featureflownotifications;

import com.example.productfeedback.controller.NotificationController;
import com.example.productfeedback.exception.GlobalExceptionHandler;
import com.example.productfeedback.repository.NotificationRepository;
import com.example.productfeedback.service.NotificationService;
import com.example.productfeedback.service.NotificationStreamService;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.data.jpa.autoconfigure.DataJpaRepositoriesAutoConfiguration;
import org.springframework.boot.hibernate.autoconfigure.HibernateJpaAutoConfiguration;
import org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration;
import org.springframework.context.annotation.Import;
import org.springframework.scheduling.annotation.EnableScheduling;

import java.util.Map;

@SpringBootApplication(exclude = {
        DataJpaRepositoriesAutoConfiguration.class,
        HibernateJpaAutoConfiguration.class,
        UserDetailsServiceAutoConfiguration.class
})
@EnableScheduling
@Import({NotificationController.class, NotificationRepository.class, NotificationService.class,
        NotificationStreamService.class, GlobalExceptionHandler.class})
public class NotificationsApplication {
    public static void run(String[] args) {
        SpringApplication application = new SpringApplication(NotificationsApplication.class);
        application.setDefaultProperties(Map.of("spring.config.name", "notifications"));
        application.run(args);
    }
}
