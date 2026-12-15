package com.example.productfeedback.service;

import com.example.productfeedback.model.Notification;

public interface NotificationPublisher {
    void create(Notification notification);

    void deleteAccountNotifications(Long userId);
}
