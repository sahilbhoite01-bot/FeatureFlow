package com.example.productfeedback.controller;

import com.example.productfeedback.model.Notification;
import com.example.productfeedback.security.AccountPrincipal;
import com.example.productfeedback.security.NotificationSession;
import com.example.productfeedback.service.NotificationService;
import com.example.productfeedback.service.NotificationStreamService;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;
import java.util.Map;

@RestController
@Profile("!split-notifications")
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final NotificationStreamService streams;
    private final NotificationSession sessions;

    public NotificationController(NotificationService notificationService, NotificationStreamService streams,
                                  NotificationSession sessions) {
        this.notificationService = notificationService;
        this.streams = streams;
        this.sessions = sessions;
    }

    @GetMapping
    public List<Notification> getNotifications(@AuthenticationPrincipal AccountPrincipal actor) {
        return notificationService.getNotifications(actor.requireUserId());
    }

    @GetMapping("/unread-count")
    public Map<String, Object> getUnreadCount(@AuthenticationPrincipal AccountPrincipal actor) {
        return Map.of("count", notificationService.getUnreadCount(actor.requireUserId()));
    }

    @GetMapping(path = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public ResponseEntity<SseEmitter> stream(@AuthenticationPrincipal AccountPrincipal actor,
                                            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        return ResponseEntity.ok().header("Cache-Control", "no-store").header("X-Accel-Buffering", "no")
                .body(streams.open(actor.requireUserId(), () -> sessions.isActive(actor, authorization)));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(@PathVariable Long id, @AuthenticationPrincipal AccountPrincipal actor) {
        notificationService.markAsRead(id, actor.requireUserId());
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/read-all")
    public ResponseEntity<Void> markAllAsRead(@AuthenticationPrincipal AccountPrincipal actor) {
        notificationService.markAllAsRead(actor.requireUserId());
        return ResponseEntity.noContent().build();
    }
}
