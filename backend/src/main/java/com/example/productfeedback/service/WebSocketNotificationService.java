package com.example.productfeedback.service;

import com.example.productfeedback.model.Notification;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class WebSocketNotificationService {

    private final SimpMessagingTemplate messagingTemplate;

    public WebSocketNotificationService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void sendNotification(Long userId, Notification notification) {
        messagingTemplate.convertAndSendToUser(
                userId.toString(),
                "/queue/notifications",
                notification
        );
    }

    public void sendUnreadCountUpdate(Long userId, long unreadCount) {
        messagingTemplate.convertAndSendToUser(
                userId.toString(),
                "/queue/notifications/count",
                java.util.Map.of("count", unreadCount)
        );
    }
}
