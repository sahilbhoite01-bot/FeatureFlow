package com.example.productfeedback.service;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.time.Duration;
import java.util.Base64;
import java.util.Locale;
import java.util.Set;

import static java.util.HexFormat.of;

@Component
public class GoogleSignIn {
    public static final String CALLBACK_PATH = "/api/auth/google/callback";

    private final String clientId;
    private final String clientSecret;
    private final URI redirectUri;
    private final RestClient http;
    private final NimbusJwtDecoder decoder;

    public GoogleSignIn(@Value("${GOOGLE_CLIENT_ID:}") String clientId,
                        @Value("${GOOGLE_CLIENT_SECRET:}") String clientSecret,
                        @Value("${app.base-url}") String appBaseUrl) {
        this.clientId = clientId.strip();
        this.clientSecret = clientSecret.strip();
        this.redirectUri = isEnabled() ? callbackUri(appBaseUrl) : null;

        var requests = new SimpleClientHttpRequestFactory();
        requests.setConnectTimeout(Duration.ofSeconds(5));
        requests.setReadTimeout(Duration.ofSeconds(5));
        http = RestClient.builder().requestFactory(requests).build();
        decoder = NimbusJwtDecoder.withJwkSetUri("https://www.googleapis.com/oauth2/v3/certs")
                .restOperations(new RestTemplate(requests)).build();
    }

    public boolean isEnabled() {
        return !clientId.isEmpty() && !clientSecret.isEmpty();
    }

    public boolean usesHttps() {
        return "https".equals(redirectUri.getScheme());
    }

    public URI authorizationUri(String state, String verifier, String nonce) {
        String challenge = Base64.getUrlEncoder().withoutPadding()
                .encodeToString(of().parseHex(SessionService.hashToken(verifier)));
        return UriComponentsBuilder.fromUriString("https://accounts.google.com/o/oauth2/v2/auth")
                .queryParam("client_id", "{clientId}").queryParam("redirect_uri", "{redirectUri}")
                .queryParam("response_type", "code").queryParam("scope", "{scope}")
                .queryParam("state", state).queryParam("nonce", nonce)
                .queryParam("code_challenge", challenge).queryParam("code_challenge_method", "S256")
                .encode().buildAndExpand(clientId, redirectUri.toString(), "openid email profile").toUri();
    }

    public AuthService.GoogleIdentity exchange(String code, String verifier, String nonce) {
        var parameters = new LinkedMultiValueMap<String, String>();
        parameters.add("grant_type", "authorization_code");
        parameters.add("client_id", clientId);
        parameters.add("client_secret", clientSecret);
        parameters.add("redirect_uri", redirectUri.toString());
        parameters.add("code", code);
        parameters.add("code_verifier", verifier);

        try {
            TokenResponse token = http.post().uri("https://oauth2.googleapis.com/token")
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(parameters).retrieve().body(TokenResponse.class);
            if (token == null || token.idToken() == null) throw invalidIdentity();
            return verifiedIdentity(decoder.decode(token.idToken()), nonce);
        } catch (RestClientException | JwtException | IllegalArgumentException exception) {
            // Provider failures can contain credentials or token responses.
            throw invalidIdentity();
        }
    }

    AuthService.GoogleIdentity verifiedIdentity(Jwt token, String nonce) {
        String issuer = token.getClaimAsString("iss");
        String authorizedParty = token.getClaimAsString("azp");
        var audience = token.getAudience();
        String subject = token.getSubject();
        String email = token.getClaimAsString("email");
        if (!("https://accounts.google.com".equals(issuer) || "accounts.google.com".equals(issuer))
                || audience == null || !audience.contains(clientId)
                || ((audience.size() > 1 || authorizedParty != null) && !clientId.equals(authorizedParty))
                || token.getExpiresAt() == null || token.getIssuedAt() == null
                || !nonce.equals(token.getClaimAsString("nonce"))
                || subject == null || subject.isBlank() || subject.length() > 255
                || email == null || email.length() > 255 || !email.matches("[^@\\s]+@[^@\\s]+")
                || !Boolean.TRUE.equals(token.getClaimAsBoolean("email_verified"))) {
            throw invalidIdentity();
        }

        email = email.toLowerCase(Locale.ROOT);
        String hostedDomain = token.getClaimAsString("hd");
        if (!email.endsWith("@gmail.com") && (hostedDomain == null || hostedDomain.isBlank())) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY);
        }

        String name = token.getClaimAsString("name");
        if (name == null || name.isBlank()) name = email.substring(0, email.indexOf('@'));
        int length = Math.min(100, name.codePointCount(0, name.length()));
        return new AuthService.GoogleIdentity(subject, email, name.substring(0, name.offsetByCodePoints(0, length)));
    }

    private static URI callbackUri(String appBaseUrl) {
        URI origin = URI.create(appBaseUrl);
        String host = origin.getHost();
        if (host == null || origin.getUserInfo() != null || origin.getQuery() != null || origin.getFragment() != null
                || !(origin.getPath().isEmpty() || "/".equals(origin.getPath()))
                || !("https".equals(origin.getScheme()) || ("http".equals(origin.getScheme())
                        && Set.of("localhost", "127.0.0.1", "[::1]").contains(host)))) {
            throw new IllegalArgumentException("Google sign-in requires APP_BASE_URL to be the public HTTPS origin or localhost");
        }
        return origin.resolve(CALLBACK_PATH);
    }

    private static ResponseStatusException invalidIdentity() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    }

    private record TokenResponse(@JsonProperty("id_token") String idToken) {}
}
