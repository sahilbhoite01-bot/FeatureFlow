package com.example.productfeedback.security;

import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;

@Component
@Order(1)
public class RateLimitingFilter implements Filter {

    private static final Logger log = LoggerFactory.getLogger(RateLimitingFilter.class);

    private final Map<String, RateBucket> buckets = new ConcurrentHashMap<>();
    private final AtomicLong lastCleanup = new AtomicLong();

    private static final int AUTH_MAX_REQUESTS = 5;
    private static final long AUTH_WINDOW_MS = 60_000;

    @Override
    public void doFilter(ServletRequest servletRequest, ServletResponse servletResponse,
                         FilterChain chain) throws IOException, ServletException {
        HttpServletRequest request = (HttpServletRequest) servletRequest;
        HttpServletResponse response = (HttpServletResponse) servletResponse;

        String path = request.getServletPath();

        boolean isAuthEndpoint = "POST".equals(request.getMethod()) && (path.equals("/api/auth/login")
                || path.equals("/api/auth/register")
                || path.equals("/api/auth/forgot-password")
                || path.equals("/api/auth/reset-password")
                || path.equals("/api/auth/verify-email")
                || path.equals("/api/auth/resend-verification")
                || path.equals("/api/contact")
                || path.equals("/api/companies/login")
                || path.equals("/api/companies/register"));

        if (isAuthEndpoint) {
            long now = System.currentTimeMillis();
            long previousCleanup = lastCleanup.get();
            if (now - previousCleanup >= AUTH_WINDOW_MS && lastCleanup.compareAndSet(previousCleanup, now)) {
                buckets.entrySet().removeIf(entry -> entry.getValue().expired(now));
            }
            String key = path + "|" + request.getRemoteAddr();

            RateBucket bucket = buckets.computeIfAbsent(key, k -> new RateBucket(AUTH_WINDOW_MS));
            if (!bucket.tryConsume()) {
                log.warn("Rate limit exceeded for an authentication operation");
                response.setStatus(429);
                response.setContentType("application/json");
                response.getWriter().write("{\"success\":false,\"error\":\"Too many requests. Please try again later.\"}");
                return;
            }
        }

        chain.doFilter(servletRequest, servletResponse);
    }

    static class RateBucket {
        private final long windowMs;
        private final AtomicInteger count;
        private long windowStart;

        RateBucket(long windowMs) {
            this.windowMs = windowMs;
            this.count = new AtomicInteger(0);
            this.windowStart = System.currentTimeMillis();
        }

        synchronized boolean tryConsume() {
            long now = System.currentTimeMillis();
            if (now - windowStart > windowMs) {
                count.set(0);
                windowStart = now;
            }
            return count.incrementAndGet() <= AUTH_MAX_REQUESTS;
        }

        synchronized boolean expired(long now) {
            return now - windowStart > windowMs;
        }
    }
}
