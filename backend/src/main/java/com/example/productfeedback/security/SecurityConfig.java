package com.example.productfeedback.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import com.example.productfeedback.exception.GlobalExceptionHandler;
import tools.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.DispatcherType;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;
import java.util.Arrays;
import java.io.IOException;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    @Value("${cors.allowed.origins}")
    private String allowedOrigins;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, ObjectMapper json) throws Exception {

        http
            .cors(cors -> {})
            .csrf(csrf -> csrf.disable())
            .exceptionHandling(errors -> errors
                    .authenticationEntryPoint((request, response, exception) -> writeError(response, json, HttpStatus.UNAUTHORIZED, "Sign-in is required"))
                    .accessDeniedHandler((request, response, exception) -> writeError(response, json, HttpStatus.FORBIDDEN, "Access denied")))
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .authorizeHttpRequests(auth -> auth
                .dispatcherTypeMatchers(DispatcherType.ASYNC).permitAll()
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/actuator/health", "/actuator/health/liveness", "/actuator/health/readiness").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/ai/chat").permitAll()
                .requestMatchers("/api/upload", "/api/upload/**", "/uploads/**", "/api/ai/**", "/ws/**", "/h2-console/**").denyAll()
                .requestMatchers("/api/auth/login", "/api/auth/register", "/api/auth/forgot-password", "/api/auth/reset-password", "/api/auth/refresh", "/api/auth/logout").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/verify-email", "/api/auth/resend-verification").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/auth/google", "/api/auth/google/start", "/api/auth/google/callback").permitAll()
                .requestMatchers("/api/contact").permitAll()

                // Swagger UI
                .requestMatchers("/swagger-ui/**", "/v3/api-docs/**", "/swagger-ui.html").permitAll()
                .requestMatchers("/api/companies/login", "/api/companies/register", "/api/companies/refresh").permitAll()

                .requestMatchers(HttpMethod.GET, "/api/features/subscribed", "/api/features/subscribed/ids").hasAnyAuthority("USER", "ADMIN", "SUPER_ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/features/**", "/api/companies", "/api/companies/{id}", "/api/companies/slug/{slug}", "/api/reviews").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/users/public/**", "/api/users/*/brief", "/api/users/leaderboard").permitAll()
                .requestMatchers("/api/users/**", "/api/bookmarks/**", "/api/notifications/**", "/api/reviews").hasAnyAuthority("USER", "ADMIN", "SUPER_ADMIN")

                // Admin-only endpoints (ADMIN or SUPER_ADMIN)
                .requestMatchers("/api/admin/**").hasAnyAuthority("ADMIN", "SUPER_ADMIN")

                // Super-admin-only endpoints
                .requestMatchers("/api/super-admin/**").hasAuthority("SUPER_ADMIN")

                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();
        List<String> origins = Arrays.stream(allowedOrigins.split(",")).map(String::strip).filter(value -> !value.isEmpty()).toList();
        if (origins.stream().anyMatch(value -> value.contains("*"))) {
            throw new IllegalStateException("Credentialed CORS requires explicit origins");
        }
        configuration.setAllowedOrigins(origins);
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    private static void writeError(HttpServletResponse response, ObjectMapper json, HttpStatus status, String detail)
            throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        json.writeValue(response.getOutputStream(), GlobalExceptionHandler.problem(status, detail));
    }
}
