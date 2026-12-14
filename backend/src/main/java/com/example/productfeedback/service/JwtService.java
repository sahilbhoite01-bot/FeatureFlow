package com.example.productfeedback.service;

import com.example.productfeedback.model.Company;
import com.example.productfeedback.model.User;
import com.example.productfeedback.model.WorkspaceRole;
import com.example.productfeedback.security.AccountPrincipal;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;

import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Optional;
import java.util.Set;

@Service
public class JwtService {
    private static final String ISSUER = "featureflow";
    private static final Set<String> PLATFORM_ROLES = Set.of("ADMIN", "SUPER_ADMIN");

    @Value("${jwt.secret}")
    private String secret;
    @Value("${jwt.expiration:900000}")
    private long expirationTime;

    private JwtEncoder encoder;
    private JwtDecoder decoder;

    @PostConstruct
    public void init() {
        if (secret == null || secret.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalStateException("JWT_SECRET must contain at least 32 bytes");
        }
        if (expirationTime <= 0) throw new IllegalStateException("Access token lifetime must be positive");
        var key = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        encoder = NimbusJwtEncoder.withSecretKey(key).algorithm(MacAlgorithm.HS256).build();
        NimbusJwtDecoder nimbus = NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build();
        nimbus.setJwtValidator(JwtValidators.createDefaultWithIssuer(ISSUER));
        decoder = nimbus;
    }

    public static String userRole(User user) {
        String role = user.getRole();
        return role != null && PLATFORM_ROLES.contains(role) ? role : "USER";
    }

    public String generateToken(User user, String sessionId) {
        return token(user.getEmail(), user.getName(), userRole(user), "userId", user.getId(), sessionId);
    }

    public String generateCompanyToken(Company company, String sessionId) {
        return token(company.getAdminEmail(), company.getCompanyName(), "COMPANY_ADMIN", "companyId", company.getId(), sessionId);
    }

    private String token(String email, String name, String role, String idClaim, Long id, String sessionId) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder().issuer(ISSUER).subject(email).issuedAt(now)
                .expiresAt(now.plusMillis(expirationTime)).claim("role", role).claim("name", name == null ? email : name)
                .claim(idClaim, id).claim("sid", sessionId).build();
        JwsHeader headers = JwsHeader.with(MacAlgorithm.HS256).build();
        return encoder.encode(JwtEncoderParameters.from(headers, claims)).getTokenValue();
    }

    public Optional<AccountPrincipal> authenticate(String token) {
        try {
            Jwt claims = decoder.decode(token);
            String role = claims.getClaimAsString("role");
            Long userId = numericId(claims.getClaim("userId"));
            Long companyId = numericId(claims.getClaim("companyId"));
            boolean companyAccount = "COMPANY_ADMIN".equals(role) && companyId != null && userId == null;
            boolean personalAccount = role != null && ("USER".equals(role) || PLATFORM_ROLES.contains(role))
                    && userId != null && companyId == null;
            String email = claims.getSubject();
            if (email == null || !(companyAccount || personalAccount)) return Optional.empty();
            String name = claims.getClaimAsString("name");
            return Optional.of(new AccountPrincipal(userId, companyId, email,
                    name != null ? name : email, role, claims.getClaimAsString("sid"), companyAccount ? WorkspaceRole.OWNER : null));
        } catch (JwtException | IllegalArgumentException exception) {
            return Optional.empty();
        }
    }

    private Long numericId(Object value) {
        return value instanceof Number number ? number.longValue() : null;
    }

    public boolean validateToken(String token) {
        return authenticate(token).isPresent();
    }
}
