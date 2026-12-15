package com.example.productfeedback.service;

import com.example.productfeedback.model.Notification;
import com.example.productfeedback.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.context.ApplicationEventPublisher;
import com.example.productfeedback.service.NotificationStreamService.NotificationCreated;
import org.springframework.context.annotation.Profile;

import java.util.List;

@Service
@Profile("!split-notifications")
public class NotificationService implements NotificationPublisher {

    private final NotificationRepository notificationRepository;
    private final ApplicationEventPublisher events;

    public NotificationService(NotificationRepository notificationRepository, ApplicationEventPublisher events) {
        this.notificationRepository = notificationRepository;
        this.events = events;
    }

    @Transactional
    @Override
    public void create(Notification notification) {
        Notification created = notificationRepository.save(notification);
        events.publishEvent(new NotificationCreated(created.getUserId(), created.getId()));
    }

    @Transactional
    @Override
    public void deleteAccountNotifications(Long userId) {
        notificationRepository.deleteByUserIdAndPersonalAccountTrue(userId);
    }

    public List<Notification> getNotifications(Long userId) {
        return notificationRepository.findByUserIdAndPersonalAccountTrueOrderByCreatedAtDesc(userId);
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndPersonalAccountTrueAndReadFalse(userId);
    }

    @Transactional
    public void markAsRead(Long notificationId, Long userId) {
        if (notificationRepository.markAsRead(notificationId, userId) == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found");
        }
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        notificationRepository.markUnreadAsRead(userId);
    }
}
