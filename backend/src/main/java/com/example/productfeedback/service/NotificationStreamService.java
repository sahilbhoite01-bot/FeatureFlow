package com.example.productfeedback.service;

import com.example.productfeedback.security.AccountPrincipal;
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

@Service
public class NotificationStreamService {
    private final Map<UUID, Connection> connections = new ConcurrentHashMap<>();
    private final SessionService sessions;

    public NotificationStreamService(SessionService sessions) {
        this.sessions = sessions;
    }

    public synchronized SseEmitter open(AccountPrincipal actor) {
        Long userId = actor.requireUserId();
        long ownConnections = connections.values().stream().filter(connection -> userId.equals(connection.actor().userId())).count();
        if (connections.size() >= 250 || ownConnections >= 5) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Notification stream limit reached");
        }
        UUID id = UUID.randomUUID();
        SseEmitter emitter = new SseEmitter(90_000L);
        connections.put(id, new Connection(actor, emitter));
        emitter.onCompletion(() -> connections.remove(id));
        emitter.onTimeout(() -> close(id));
        emitter.onError(error -> connections.remove(id));
        send(id, emitter, SseEmitter.event().name("ready").data(Map.of("ready", true)));
        return emitter;
    }

    @TransactionalEventListener
    public void onNotification(NotificationCreated event) {
        connections.forEach((id, connection) -> {
            if (event.userId().equals(connection.actor().userId()) && stillAuthorized(id, connection)) {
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
        if (sessions.isActive(connection.actor())) return true;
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

    private record Connection(AccountPrincipal actor, SseEmitter emitter) {}
    public record NotificationCreated(Long userId, Long notificationId) {}
}
