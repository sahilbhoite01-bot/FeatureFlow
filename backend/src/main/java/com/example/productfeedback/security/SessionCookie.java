package com.example.productfeedback.security;

import com.example.productfeedback.service.SessionService;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;

@Component
public class SessionCookie {
    public static final String NAME = "featureflow_session";
    public static final String HEADER = "X-FeatureFlow-Session";

    private final boolean secure;

    public SessionCookie(@Value("${app.session.secure-cookie:true}") boolean secure) {
        this.secure = secure;
    }

    public Map<String, Object> respond(HttpServletResponse response, SessionService.Credentials credentials) {
        Duration remaining = Duration.between(Instant.now(), credentials.expiresAt());
        write(response, credentials.refreshSecret(), remaining.isNegative() ? Duration.ZERO : remaining);
        AccountPrincipal actor = credentials.principal();
        Object id = actor.userId() != null ? actor.userId() : actor.companyId();
        return Map.of("success", true, "token", credentials.token(), "type", "Bearer",
                "user", Map.of("id", id, "email", actor.email(), "name", actor.name(), "role", actor.role()));
    }

    public void clear(HttpServletResponse response) {
        write(response, "", Duration.ZERO);
    }

    public void requireBrowserIntent(String header) {
        if (!"1".equals(header)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Session request header is required");
        }
    }

    private void write(HttpServletResponse response, String secret, Duration maxAge) {
        ResponseCookie cookie = ResponseCookie.from(NAME, secret)
                .httpOnly(true).secure(secure).sameSite("Strict").path("/api").maxAge(maxAge).build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
        response.setHeader(HttpHeaders.CACHE_CONTROL, "no-store");
    }
}
