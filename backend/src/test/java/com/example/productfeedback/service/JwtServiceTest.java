package com.example.productfeedback.service;

import com.example.productfeedback.model.Company;
import com.example.productfeedback.model.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secret", "testSecretKeyForJwtTestingPurposesOnly123");
        ReflectionTestUtils.setField(jwtService, "expirationTime", 3600000L);
        jwtService.init();
    }

    @Test
    void generateToken_shouldCreateValidToken() {
        User user = new User();
        user.setId(1L);
        user.setEmail("test@test.com");
        user.setName("Test User");
        user.setRole("USER");

        String token = jwtService.generateToken(user, "test-session");
        assertNotNull(token);
        assertTrue(token.split("\\.").length == 3);
    }

    @Test
    void extractEmail_shouldReturnCorrectEmail() {
        User user = new User();
        user.setId(1L);
        user.setEmail("test@test.com");
        user.setName("Test User");
        user.setRole("USER");

        String token = jwtService.generateToken(user, "test-session");
        assertEquals("test@test.com", jwtService.authenticate(token).orElseThrow().email());
    }

    @Test
    void extractRole_shouldReturnCorrectRole() {
        User user = new User();
        user.setId(1L);
        user.setEmail("test@test.com");
        user.setName("Test User");
        user.setRole("ADMIN");

        String token = jwtService.generateToken(user, "test-session");
        assertEquals("ADMIN", jwtService.authenticate(token).orElseThrow().role());
    }

    @Test
    void extractUserId_shouldReturnCorrectId() {
        User user = new User();
        user.setId(42L);
        user.setEmail("test@test.com");
        user.setName("Test User");
        user.setRole("USER");

        String token = jwtService.generateToken(user, "test-session");
        assertEquals(42L, jwtService.authenticate(token).orElseThrow().userId());
    }

    @Test
    void validateToken_shouldRejectInvalidToken() {
        assertFalse(jwtService.validateToken("invalid.token.here"));
    }

    @Test
    void generateCompanyToken_shouldIncludeCompanyData() {
        Company company = new Company();
        company.setId(5L);
        company.setCompanyName("TestCorp");
        company.setAdminEmail("admin@testcorp.com");

        String token = jwtService.generateCompanyToken(company, "test-session");
        assertNotNull(token);
        assertEquals("admin@testcorp.com", jwtService.authenticate(token).orElseThrow().email());
        assertEquals("COMPANY_ADMIN", jwtService.authenticate(token).orElseThrow().role());
        assertEquals(5L, jwtService.authenticate(token).orElseThrow().companyId());
        assertNull(jwtService.authenticate(token).orElseThrow().userId());
        assertEquals("TestCorp", jwtService.authenticate(token).orElseThrow().name());
    }
}
