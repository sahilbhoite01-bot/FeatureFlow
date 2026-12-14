package com.example.productfeedback.service;

import com.example.productfeedback.model.Notification;
import com.example.productfeedback.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.context.ApplicationEventPublisher;
import com.example.productfeedback.service.NotificationStreamService.NotificationCreated;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final ApplicationEventPublisher events;

    public NotificationService(NotificationRepository notificationRepository, ApplicationEventPublisher events) {
        this.notificationRepository = notificationRepository;
        this.events = events;
    }

    @Transactional
    public void create(Notification notification) {
        Notification created = notificationRepository.save(notification);
        events.publishEvent(new NotificationCreated(created.getUserId(), created.getId()));
    }

    public List<Notification> getNotifications(Long userId) {
        return notificationRepository.findByUserIdAndPersonalAccountTrueOrderByCreatedAtDesc(userId);
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndPersonalAccountTrueAndReadFalse(userId);
    }

    @Transactional
    public void markAsRead(Long notificationId, Long userId) {
        Notification notif = notificationRepository.findByIdAndUserIdAndPersonalAccountTrue(notificationId, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found"));
        notif.setRead(true);
        notificationRepository.save(notif);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        notificationRepository.markUnreadAsRead(userId);
    }
}
