package com.example.productfeedback;

import com.example.productfeedback.model.Company;
import com.example.productfeedback.model.Feature;
import com.example.productfeedback.model.Feedback;
import com.example.productfeedback.model.Notification;
import com.example.productfeedback.model.User;
import com.example.productfeedback.repository.CompanyRepository;
import com.example.productfeedback.repository.FeatureRepository;
import com.example.productfeedback.repository.FeedbackRepository;
import com.example.productfeedback.repository.NotificationRepository;
import com.example.productfeedback.repository.UserRepository;
import com.example.productfeedback.security.SessionCookie;
import tools.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestInstance;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.MockMvcPrint;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc(print = MockMvcPrint.NONE)
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class TenantIsolationTests extends BackendTestEnvironment {
    @Autowired MockMvc http;
    @Autowired ObjectMapper json;
    @Autowired UserRepository users;
    @Autowired CompanyRepository companies;
    @Autowired FeatureRepository features;
    @Autowired FeedbackRepository feedback;
    @Autowired NotificationRepository notifications;
    @Autowired PasswordEncoder passwords;

    private final String fixturePassword = UUID.randomUUID().toString();
    private Company first;
    private Company second;
    private User contributor;
    private User anotherContributor;
    private long firstFeature;
    private long secondFeature;
    private long firstFeedback;
    private long secondFeedback;
    private long secondNotification;
    private String firstToken;
    private String secondToken;
    private String contributorToken;

    @BeforeAll
    void createFixtures() throws Exception {
        first = company("first");
        second = company("second");
        contributor = user("first");
        anotherContributor = user("second");
        firstFeature = feature(first, contributor);
        secondFeature = feature(second, anotherContributor);
        firstFeedback = feedback(first);
        secondFeedback = feedback(second);
        secondNotification = notifications.save(new Notification(anotherContributor.getId(), "STATUS_CHANGE",
                "Release notice", "A roadmap item was released", secondFeature)).getId();
        firstToken = authorization(login("/api/companies/login", first.getAdminEmail()));
        secondToken = authorization(login("/api/companies/login", second.getAdminEmail()));
        contributorToken = authorization(login("/api/auth/login", contributor.getEmail()));
    }

    @Test
    void preventsCrossWorkspaceFeatureEditsAndDeletion() throws Exception {
        http.perform(put("/api/features/{id}", secondFeature).header(HttpHeaders.AUTHORIZATION, firstToken)
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("title", "New title"))))
                .andExpect(status().isForbidden());
        http.perform(delete("/api/features/{id}", secondFeature).header(HttpHeaders.AUTHORIZATION, firstToken))
                .andExpect(status().isForbidden());
        http.perform(put("/api/features/{id}", firstFeature).header(HttpHeaders.AUTHORIZATION, firstToken)
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("title", "Updated title"))))
                .andExpect(status().isOk()).andExpect(jsonPath("$.title").value("Updated title"));
        assertThat(features.findById(secondFeature)).isPresent();
    }

    @Test
    void protectsPrivateDashboardAndCompanyIdentity() throws Exception {
        http.perform(get("/api/companies/{id}/dashboard", second.getId()).header(HttpHeaders.AUTHORIZATION, firstToken))
                .andExpect(status().isForbidden());
        http.perform(get("/api/companies/{id}/dashboard", second.getId()).header(HttpHeaders.AUTHORIZATION, secondToken))
                .andExpect(status().isOk()).andExpect(jsonPath("$.feedback.total").value(1));
        http.perform(get("/api/companies/me").header(HttpHeaders.AUTHORIZATION, contributorToken))
                .andExpect(status().isForbidden());
        http.perform(get("/api/companies/{id}", second.getId()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.adminEmail").doesNotExist());
    }

    @Test
    void protectsFeedbackReadsMutationsAndBulkAtomicity() throws Exception {
        http.perform(get("/api/feedback")).andExpect(status().isUnauthorized());
        http.perform(get("/api/feedback/{id}", secondFeedback).header(HttpHeaders.AUTHORIZATION, firstToken))
                .andExpect(status().isNotFound());
        http.perform(patch("/api/feedback/{id}/status", secondFeedback).header(HttpHeaders.AUTHORIZATION, firstToken)
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("status", "Resolved"))))
                .andExpect(status().isNotFound());
        http.perform(delete("/api/feedback/{id}", secondFeedback).header(HttpHeaders.AUTHORIZATION, firstToken))
                .andExpect(status().isNotFound());
        http.perform(patch("/api/feedback/batch").header(HttpHeaders.AUTHORIZATION, firstToken)
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(
                                Map.of("ids", new long[]{firstFeedback, secondFeedback}, "status", "Resolved"))))
                .andExpect(status().isNotFound());
        assertThat(feedback.findById(firstFeedback).orElseThrow().getStatus()).isEqualTo("Open");
        assertThat(feedback.findById(secondFeedback).orElseThrow().getStatus()).isEqualTo("Open");
        http.perform(get("/api/feedback/{id}", firstFeedback).header(HttpHeaders.AUTHORIZATION, firstToken))
                .andExpect(status().isOk()).andExpect(jsonPath("$.id").value(firstFeedback));
    }

    @Test
    void protectsNotificationRecipientsAndPublicIdentityFields() throws Exception {
        http.perform(get("/api/notifications/stream")).andExpect(status().isUnauthorized());
        http.perform(get("/api/notifications/stream").header(HttpHeaders.AUTHORIZATION, firstToken))
                .andExpect(status().isForbidden());
        http.perform(put("/api/notifications/{id}/read", secondNotification).header(HttpHeaders.AUTHORIZATION, contributorToken))
                .andExpect(status().isNotFound());
        assertThat(notifications.findById(secondNotification).orElseThrow().isRead()).isFalse();
        http.perform(put("/api/notifications/{id}/read", secondNotification).header(HttpHeaders.AUTHORIZATION,
                        authorization(login("/api/auth/login", anotherContributor.getEmail()))))
                .andExpect(status().isNoContent());
        http.perform(get("/api/users/public/{id}", contributor.getId()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.email").doesNotExist());
    }

    @Test
    void refreshRotatesAndLogoutRevokesSession() throws Exception {
        MvcResult before = login("/api/auth/login", contributor.getEmail());
        Cookie oldCookie = before.getResponse().getCookie(SessionCookie.NAME);
        assertThat(oldCookie).isNotNull();
        assertThat(oldCookie.isHttpOnly()).isTrue();
        assertThat(oldCookie.getSecure()).isTrue();
        assertThat(json.readTree(before.getResponse().getContentAsString()).has("refreshToken")).isFalse();
        http.perform(post("/api/auth/refresh").cookie(oldCookie)).andExpect(status().isForbidden());
        MvcResult renewed = http.perform(post("/api/auth/refresh").cookie(oldCookie).header(SessionCookie.HEADER, "1"))
                .andExpect(status().isOk()).andReturn();
        Cookie newCookie = renewed.getResponse().getCookie(SessionCookie.NAME);
        assertThat(newCookie.getValue()).isNotEqualTo(oldCookie.getValue());
        http.perform(post("/api/auth/refresh").cookie(oldCookie).header(SessionCookie.HEADER, "1"))
                .andExpect(status().isUnauthorized());
        String renewedToken = authorization(renewed);
        http.perform(post("/api/auth/logout").cookie(newCookie).header(SessionCookie.HEADER, "1")
                        .header(HttpHeaders.AUTHORIZATION, renewedToken)).andExpect(status().isNoContent());
        http.perform(get("/api/users/me").header(HttpHeaders.AUTHORIZATION, renewedToken))
                .andExpect(status().isUnauthorized());
    }

    private MvcResult login(String path, String email) throws Exception {
        return http.perform(post(path).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", email, "password", fixturePassword))))
                .andExpect(status().isOk()).andReturn();
    }

    private String authorization(MvcResult login) throws Exception {
        return "Bearer " + json.readTree(login.getResponse().getContentAsString()).get("token").asText();
    }

    private Company company(String name) {
        Company company = new Company();
        company.setCompanyName(name);
        company.setCompanyIdentifier(name + "-workspace");
        company.setAdminEmail(name + "@company.example");
        company.setPassword(passwords.encode(fixturePassword));
        return companies.save(company);
    }

    private User user(String name) {
        User user = new User();
        user.setName(name);
        user.setEmail(name + "@person.example");
        user.setPassword(passwords.encode(fixturePassword));
        return users.save(user);
    }

    private Long feature(Company company, User user) {
        Feature feature = new Feature();
        feature.setTitle("A roadmap item");
        feature.setDescription("Example description");
        feature.setCompanyId(company.getId());
        feature.setUserId(user.getId());
        return features.save(feature).getId();
    }

    private Long feedback(Company company) {
        Feedback item = new Feedback();
        item.setTitle("A private suggestion");
        item.setDescription("Example description");
        item.setCompanyId(company.getId());
        item.setStatus("Open");
        item.setCreatedAt(java.time.LocalDateTime.now());
        return feedback.save(item).getId();
    }
}
