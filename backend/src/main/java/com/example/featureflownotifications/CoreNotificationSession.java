package com.example.featureflownotifications;

import com.example.productfeedback.security.AccountPrincipal;
import com.example.productfeedback.security.NotificationSession;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.net.http.HttpClient;
import java.time.Duration;

@Component
class CoreNotificationSession implements NotificationSession {
    private final RestClient core;

    CoreNotificationSession(@Value("${featureflow.core-url}") String coreUrl) {
        var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(2)).build());
        factory.setReadTimeout(Duration.ofSeconds(2));
        core = RestClient.builder().baseUrl(coreUrl).requestFactory(factory).build();
    }

    Long authenticate(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sign-in is required");
        }
        try {
            return core.get().uri("/api/auth/notification-session").header(HttpHeaders.AUTHORIZATION, authorization)
                    .retrieve()
                    .onStatus(status -> status.value() == 401 || status.value() == 403, (request, response) -> {
                        boolean forbidden = response.getStatusCode().value() == 403;
                        throw new ResponseStatusException(forbidden ? HttpStatus.FORBIDDEN : HttpStatus.UNAUTHORIZED,
                                forbidden ? "Access denied" : "Sign-in is required");
                    })
                    .requiredBody(Long.class);
        } catch (RestClientException failure) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Session check is unavailable");
        }
    }

    @Override
    public boolean isActive(AccountPrincipal actor, String authorization) {
        try {
            return actor.userId().equals(authenticate(authorization));
        } catch (ResponseStatusException failure) {
            return false;
        }
    }
}
