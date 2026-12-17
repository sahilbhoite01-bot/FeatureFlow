package com.example.productfeedback.controller;

import com.example.productfeedback.security.SessionCookie;
import com.example.productfeedback.service.AuthService;
import com.example.productfeedback.service.GoogleSignIn;
import com.example.productfeedback.service.SessionService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.WebUtils;

import java.net.URI;
import java.time.Duration;
import java.util.Map;

@RestController
@RequestMapping("/api/auth/google")
public class GoogleSignInController {
    private final GoogleSignIn google;
    private final AuthService auth;
    private final SessionService sessions;
    private final SessionCookie sessionCookie;

    public GoogleSignInController(GoogleSignIn google, AuthService auth, SessionService sessions,
                                  SessionCookie sessionCookie) {
        this.google = google;
        this.auth = auth;
        this.sessions = sessions;
        this.sessionCookie = sessionCookie;
    }

    @GetMapping
    public ResponseEntity<Map<String, Boolean>> availability() {
        return ResponseEntity.ok().header(HttpHeaders.CACHE_CONTROL, "no-store")
                .body(Map.of("enabled", google.isEnabled()));
    }

    @GetMapping("/start")
    public ResponseEntity<Void> start(HttpServletResponse response) {
        if (!google.isEnabled()) return result("unavailable");

        String state = SessionService.newToken();
        String verifier = SessionService.newToken();
        String nonce = SessionService.newToken();
        writeFlowCookie(response, String.join(".", state, verifier, nonce), Duration.ofMinutes(5));
        return redirect(google.authorizationUri(state, verifier, nonce));
    }

    @GetMapping("/callback")
    public ResponseEntity<Void> callback(@RequestParam(required = false) String code,
                                         @RequestParam(required = false) String state,
                                         @RequestParam(required = false) String error,
                                         HttpServletRequest request, HttpServletResponse response) {
        if (!google.isEnabled()) return result("unavailable");

        var cookie = WebUtils.getCookie(request, flowCookieName());
        if (cookie == null || !cookie.getValue().matches("[A-Za-z0-9_-]{43}(\\.[A-Za-z0-9_-]{43}){2}")) {
            return result("retry");
        }
        String[] flow = cookie.getValue().split("\\.");
        if (!flow[0].equals(state)) return result("retry");
        writeFlowCookie(response, "", Duration.ZERO);
        if ("access_denied".equals(error)) return result("cancelled");
        if (error != null || code == null || code.isBlank() || code.length() > 4096) return result("retry");

        try {
            var identity = google.exchange(code, flow[1], flow[2]);
            var account = auth.loginWithGoogle(identity);
            sessionCookie.respond(response, sessions.issuePersonal(account));
            return result("success");
        } catch (ResponseStatusException exception) {
            if (exception.getStatusCode() == HttpStatus.CONFLICT) return result("account");
            if (exception.getStatusCode() == HttpStatus.UNPROCESSABLE_ENTITY) return result("email");
            return result("retry");
        } catch (DataIntegrityViolationException exception) {
            return result("retry");
        }
    }

    private String flowCookieName() {
        return google.usesHttps() ? "__Host-featureflow_google" : "featureflow_google";
    }

    private void writeFlowCookie(HttpServletResponse response, String value, Duration ttl) {
        var cookie = ResponseCookie.from(flowCookieName(), value).httpOnly(true).secure(google.usesHttps())
                .sameSite("Lax").path("/").maxAge(ttl).build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    private static ResponseEntity<Void> result(String status) {
        return redirect(URI.create("/login?google=" + status));
    }

    private static ResponseEntity<Void> redirect(URI destination) {
        return ResponseEntity.status(HttpStatus.SEE_OTHER).location(destination)
                .header(HttpHeaders.CACHE_CONTROL, "no-store").header("Referrer-Policy", "no-referrer").build();
    }
}
