package com.example.productfeedback;

import com.example.productfeedback.model.User;
import com.example.productfeedback.repository.UserRepository;
import com.example.productfeedback.security.SessionCookie;
import com.example.productfeedback.service.AuthService.GoogleIdentity;
import com.example.productfeedback.service.GoogleSignIn;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.MockMvcPrint;
import org.springframework.http.HttpHeaders;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {"GOOGLE_CLIENT_ID=test-client", "GOOGLE_CLIENT_SECRET=test-secret"})
@AutoConfigureMockMvc(print = MockMvcPrint.NONE)
class GoogleSignInTests extends BackendTestEnvironment {
    @Autowired MockMvc http;
    @Autowired UserRepository users;
    @MockitoSpyBean GoogleSignIn google;

    @Test
    void createsPersonalAccountAndIssuesARefreshableFeatureFlowSession() throws Exception {
        String email = UUID.randomUUID() + "@gmail.com";
        var identity = new GoogleIdentity(UUID.randomUUID().toString(), email, "Google User");
        Flow flow = start();
        assertEquals("accounts.google.com", URI.create(flow.authorization()).getHost());
        assertEquals("S256", UriComponentsBuilder.fromUriString(flow.authorization()).build().getQueryParams().getFirst("code_challenge_method"));
        String[] secrets = flow.cookie().getValue().split("\\.");
        doReturn(identity).when(google).exchange("google-code", secrets[1], secrets[2]);

        Cookie refresh = http.perform(get(GoogleSignIn.CALLBACK_PATH).cookie(flow.cookie())
                        .param("state", flow.state()).param("code", "google-code"))
                .andExpect(redirectedUrl("/login?google=success"))
                .andExpect(cookie().maxAge("featureflow_google", 0))
                .andExpect(cookie().httpOnly(SessionCookie.NAME, true))
                .andReturn().getResponse().getCookie(SessionCookie.NAME);
        User account = users.findByGoogleSubject(identity.subject()).orElseThrow();
        assertTrue(account.isEmailVerified());
        Cookie rotated = http.perform(post("/api/auth/refresh").cookie(refresh).header(SessionCookie.HEADER, "1"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.user.email").value(email))
                .andExpect(jsonPath("$.user.role").value("USER"))
                .andReturn().getResponse().getCookie(SessionCookie.NAME);

        account.setRole("ADMIN");
        users.saveAndFlush(account);
        http.perform(post("/api/auth/refresh").cookie(rotated).header(SessionCookie.HEADER, "1"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void rejectsMismatchedStateBeforeExchangingTheCode() throws Exception {
        Flow flow = start();
        http.perform(get(GoogleSignIn.CALLBACK_PATH).cookie(flow.cookie())
                        .param("state", "wrong").param("code", "google-code"))
                .andExpect(redirectedUrl("/login?google=retry")).andExpect(cookie().doesNotExist(SessionCookie.NAME));
        verify(google, never()).exchange(anyString(), anyString(), anyString());
    }

    @Test
    void linksOnlyVerifiedExistingPersonalAccounts() throws Exception {
        var user = new User();
        user.setEmail(UUID.randomUUID() + "@gmail.com");
        user.setName("Existing account");
        user = users.saveAndFlush(user);
        var identity = new GoogleIdentity(UUID.randomUUID().toString(), user.getEmail(), "Google name");
        doReturn(identity).when(google).exchange(anyString(), anyString(), anyString());

        Flow first = start();
        http.perform(get(GoogleSignIn.CALLBACK_PATH).cookie(first.cookie())
                        .param("state", first.state()).param("code", "google-code"))
                .andExpect(redirectedUrl("/login?google=account")).andExpect(cookie().doesNotExist(SessionCookie.NAME));

        user.setEmailVerified(true);
        user.setRole("ADMIN");
        users.saveAndFlush(user);
        Flow second = start();
        http.perform(get(GoogleSignIn.CALLBACK_PATH).cookie(second.cookie())
                        .param("state", second.state()).param("code", "google-code"))
                .andExpect(redirectedUrl("/login?google=account")).andExpect(cookie().doesNotExist(SessionCookie.NAME));

        user.setRole("USER");
        users.saveAndFlush(user);
        Flow third = start();
        http.perform(get(GoogleSignIn.CALLBACK_PATH).cookie(third.cookie())
                        .param("state", third.state()).param("code", "google-code"))
                .andExpect(redirectedUrl("/login?google=success"));
        assertEquals(user.getId(), users.findByGoogleSubject(identity.subject()).orElseThrow().getId());
    }

    private Flow start() throws Exception {
        var response = http.perform(get("/api/auth/google/start"))
                .andExpect(status().isSeeOther()).andExpect(cookie().httpOnly("featureflow_google", true))
                .andExpect(cookie().sameSite("featureflow_google", "Lax"))
                .andReturn().getResponse();
        String authorization = response.getHeader(HttpHeaders.LOCATION);
        String state = UriComponentsBuilder.fromUriString(authorization).build().getQueryParams().getFirst("state");
        return new Flow(authorization, state, response.getCookie("featureflow_google"));
    }

    private record Flow(String authorization, String state, Cookie cookie) {}
}
