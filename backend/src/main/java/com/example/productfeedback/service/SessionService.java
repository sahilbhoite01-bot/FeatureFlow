package com.example.productfeedback.service;

import com.example.productfeedback.model.AuthSession;
import com.example.productfeedback.model.Company;
import com.example.productfeedback.model.User;
import com.example.productfeedback.repository.AuthSessionRepository;
import com.example.productfeedback.repository.CompanyRepository;
import com.example.productfeedback.repository.UserRepository;
import com.example.productfeedback.security.AccountPrincipal;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Objects;
import java.util.UUID;

@Service
public class SessionService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private final AuthSessionRepository sessions;
    private final UserRepository users;
    private final CompanyRepository companies;
    private final JwtService jwt;
    private final Duration refreshLifetime;

    public SessionService(AuthSessionRepository sessions, UserRepository users, CompanyRepository companies,
                          JwtService jwt, @Value("${jwt.refresh.expiration:604800000}") long refreshMillis) {
        this.sessions = sessions;
        this.users = users;
        this.companies = companies;
        this.jwt = jwt;
        this.refreshLifetime = Duration.ofMillis(refreshMillis);
        if (refreshLifetime.isNegative() || refreshLifetime.isZero()) {
            throw new IllegalArgumentException("Refresh session lifetime must be positive");
        }
    }

    @Transactional
    public Credentials issue(User user) {
        return create(user.getId(), null, false);
    }

    @Transactional
    public Credentials issuePersonal(User user) {
        return create(user.getId(), null, true);
    }

    @Transactional
    public Credentials issue(Company company) {
        return create(null, company.getId(), false);
    }

    private Credentials create(Long userId, Long companyId, boolean personalOnly) {
        String secret = newToken();
        AuthSession session = sessions.save(new AuthSession(UUID.randomUUID().toString(), userId, companyId,
                hashToken(secret), Instant.now().plus(refreshLifetime), personalOnly));
        return credentials(session, secret);
    }

    @Transactional
    public Credentials rotate(String secret) {
        return rotate(secret, false);
    }

    @Transactional
    public Credentials rotateCompany(String secret) {
        return rotate(secret, true);
    }

    private Credentials rotate(String secret, boolean companyOnly) {
        if (secret == null || secret.length() != 43) throw invalidSession();
        AuthSession session = sessions.findByRefreshHash(hashToken(secret)).filter(AuthSession::isActive)
                .filter(row -> !companyOnly || row.getCompanyId() != null)
                .orElseThrow(SessionService::invalidSession);
        String nextSecret = newToken();
        session.setRefreshHash(hashToken(nextSecret));
        return credentials(session, nextSecret);
    }

    @Transactional
    public void revoke(String secret, AccountPrincipal actor) {
        if (secret != null && secret.length() == 43) {
            sessions.findByRefreshHash(hashToken(secret)).ifPresent(AuthSession::revoke);
        }
        if (actor != null && actor.sessionId() != null) {
            sessions.findById(actor.sessionId()).ifPresent(AuthSession::revoke);
        }
    }

    public boolean isActive(AccountPrincipal actor) {
        if (actor.sessionId() == null) return false;
        return sessions.findById(actor.sessionId()).filter(AuthSession::isActive)
                .filter(session -> Objects.equals(session.getUserId(), actor.userId())
                        && Objects.equals(session.getCompanyId(), actor.userId() == null ? actor.companyId() : null))
                .map(session -> actor.userId() != null
                        ? users.findById(actor.userId()).filter(user -> JwtService.userRole(user).equals(actor.role())
                                && Objects.equals(user.getEmail(), actor.email())).isPresent()
                        : companies.findById(actor.companyId()).filter(company -> Objects.equals(company.getAdminEmail(), actor.email())).isPresent())
                .orElse(false);
    }

    private Credentials credentials(AuthSession session, String secret) {
        String accessToken;
        if (session.getUserId() != null) {
            User user = users.findById(session.getUserId()).orElseThrow(SessionService::invalidSession);
            if (session.isPersonalOnly() && !"USER".equals(JwtService.userRole(user))) throw invalidSession();
            accessToken = jwt.generateToken(user, session.getId());
        } else {
            Company company = companies.findById(session.getCompanyId()).orElseThrow(SessionService::invalidSession);
            accessToken = jwt.generateCompanyToken(company, session.getId());
        }
        return new Credentials(accessToken, secret, session.getExpiresAt(), jwt.authenticate(accessToken).orElseThrow());
    }

    public static String newToken() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public static String hashToken(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable", exception);
        }
    }

    private static ResponseStatusException invalidSession() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session expired or revoked");
    }

    public record Credentials(String token, String refreshSecret, Instant expiresAt, AccountPrincipal principal) {}
}
