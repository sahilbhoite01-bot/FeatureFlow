package com.example.productfeedback.service;

import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.BooleanSupplier;

@Service
@Profile("!split-notifications")
public class NotificationStreamService {
    private final Map<UUID, Connection> connections = new ConcurrentHashMap<>();

    public synchronized SseEmitter open(Long userId, BooleanSupplier authorized) {
        long ownConnections = connections.values().stream().filter(connection -> userId.equals(connection.userId())).count();
        if (connections.size() >= 250 || ownConnections >= 5) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Notification stream limit reached");
        }
        UUID id = UUID.randomUUID();
        SseEmitter emitter = new SseEmitter(90_000L);
        connections.put(id, new Connection(userId, authorized, emitter));
        emitter.onCompletion(() -> connections.remove(id));
        emitter.onTimeout(() -> close(id));
        emitter.onError(error -> connections.remove(id));
        send(id, emitter, SseEmitter.event().name("ready").data(Map.of("ready", true)));
        return emitter;
    }

    @TransactionalEventListener
    public void onNotification(NotificationCreated event) {
        notifyUser(event);
    }

    public void notifyUser(NotificationCreated event) {
        connections.forEach((id, connection) -> {
            if (event.userId().equals(connection.userId()) && stillAuthorized(id, connection)) {
                send(id, connection.emitter(), SseEmitter.event().name("notification")
                        .id(event.notificationId().toString()).data(Map.of("id", event.notificationId())));
            }
        });
    }

    @Scheduled(fixedDelay = 20_000)
    public void heartbeat() {
        connections.forEach((id, connection) -> {
            if (stillAuthorized(id, connection)) {
                send(id, connection.emitter(), SseEmitter.event().comment("heartbeat"));
            }
        });
    }

    private boolean stillAuthorized(UUID id, Connection connection) {
        if (connection.authorized().getAsBoolean()) return true;
        close(id);
        return false;
    }

    private void send(UUID id, SseEmitter emitter, SseEmitter.SseEventBuilder event) {
        try {
            emitter.send(event);
        } catch (IOException | IllegalStateException failure) {
            close(id);
        }
    }

    private void close(UUID id) {
        Connection connection = connections.remove(id);
        if (connection != null) connection.emitter().complete();
    }

    private record Connection(Long userId, BooleanSupplier authorized, SseEmitter emitter) {}
    public record NotificationCreated(Long userId, Long notificationId) {}
}
