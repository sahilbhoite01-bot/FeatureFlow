package com.example.productfeedback;

import com.example.productfeedback.service.EmailService;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.MockMvcPrint;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import java.util.Map;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc(print = MockMvcPrint.NONE)
class WorkspaceLifecycleTests extends BackendTestEnvironment {
    private static final String WORKSPACE_HEADER = "X-FeatureFlow-Workspace";
    @Autowired MockMvc http;
    @Autowired ObjectMapper json;
    @MockitoBean EmailService mail;
    private final String password = UUID.randomUUID().toString();

    @Test
    void verifiesOwnersAndScopesVerifiedTeamMembersByWorkspaceRole() throws Exception {
        String ownerEmail = "workspace-owner@example.test";
        String memberEmail = "workspace-member@example.test";
        String outsiderEmail = "workspace-outsider@example.test";
        register(ownerEmail);
        register(memberEmail);
        register(outsiderEmail);

        JsonNode owner = login(ownerEmail);
        String ownerAuth = authorization(owner);
        http.perform(json(post("/api/workspaces"), Map.of("name", "First Team", "slug", "first-team"))
                        .header(HttpHeaders.AUTHORIZATION, ownerAuth)).andExpect(status().isForbidden());

        verifyEmail(ownerEmail);
        verifyEmail(memberEmail);
        verifyEmail(outsiderEmail);
        long first = create(ownerAuth, "First Team", "first-team");
        long second = create(ownerAuth, "Second Team", "second-team");

        http.perform(get("/api/companies/slug/first-team")).andExpect(status().isOk())
                .andExpect(jsonPath("$.companyName").value("First Team")).andExpect(jsonPath("$.adminEmail").doesNotExist());

        invite(ownerAuth, first, memberEmail, "VIEWER");
        invite(ownerAuth, second, memberEmail, "PRODUCT_MANAGER");
        ArgumentCaptor<String> invitationTokens = ArgumentCaptor.forClass(String.class);
        verify(mail, times(2)).sendWorkspaceInvitation(eq(memberEmail), invitationTokens.capture());
        String memberAuth = authorization(login(memberEmail));
        String outsiderAuth = authorization(login(outsiderEmail));
        String viewerInvite = invitationTokens.getAllValues().get(0);
        String managerInvite = invitationTokens.getAllValues().get(1);

        accept(outsiderAuth, managerInvite).andExpect(status().isBadRequest());
        accept(memberAuth, viewerInvite).andExpect(status().isOk()).andExpect(jsonPath("$.role").value("VIEWER"));
        accept(memberAuth, managerInvite).andExpect(status().isOk()).andExpect(jsonPath("$.role").value("PRODUCT_MANAGER"));
        accept(memberAuth, managerInvite).andExpect(status().isBadRequest());

        http.perform(get("/api/workspaces").header(HttpHeaders.AUTHORIZATION, memberAuth))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(2));
        http.perform(get("/api/companies/me").header(HttpHeaders.AUTHORIZATION, outsiderAuth)
                        .header(WORKSPACE_HEADER, first)).andExpect(status().isForbidden());
        http.perform(get("/api/companies/{id}/dashboard", second).header(HttpHeaders.AUTHORIZATION, memberAuth)
                        .header(WORKSPACE_HEADER, first)).andExpect(status().isForbidden());
        http.perform(get("/api/companies/{id}/dashboard", first).header(HttpHeaders.AUTHORIZATION, memberAuth)
                        .header(WORKSPACE_HEADER, first)).andExpect(status().isOk());
        http.perform(get("/api/workspaces/{id}/members", first).header(HttpHeaders.AUTHORIZATION, memberAuth))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].email").isEmpty());

        long firstFeature = addFeature(ownerAuth, first);
        long secondFeature = addFeature(ownerAuth, second);
        http.perform(put("/api/features/{id}/status", firstFeature).param("status", "PLANNED")
                        .header(HttpHeaders.AUTHORIZATION, memberAuth).header(WORKSPACE_HEADER, first))
                .andExpect(status().isForbidden());
        http.perform(put("/api/features/{id}/status", secondFeature).param("status", "PLANNED")
                        .header(HttpHeaders.AUTHORIZATION, memberAuth).header(WORKSPACE_HEADER, second))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("PLANNED"));
        http.perform(delete("/api/workspaces/{id}/members/{userId}", first, owner.get("user").get("id").asLong())
                        .header(HttpHeaders.AUTHORIZATION, ownerAuth)).andExpect(status().isConflict());

        long submittedFeature = body(http.perform(json(post("/api/features"), Map.of("title", "Customer idea",
                        "description", "A real customer suggestion", "companyId", second))
                        .header(HttpHeaders.AUTHORIZATION, outsiderAuth)).andExpect(status().isOk()).andReturn()).get("id").asLong();
        http.perform(post("/api/features/{id}/subscribe", submittedFeature).header(HttpHeaders.AUTHORIZATION, outsiderAuth))
                .andExpect(status().isOk());
        MvcResult inbox = http.perform(get("/api/feedback").header(HttpHeaders.AUTHORIZATION, memberAuth)
                        .header(WORKSPACE_HEADER, second)).andExpect(status().isOk()).andReturn();
        long requestId = body(inbox).get(0).get("id").asLong();
        http.perform(json(post("/api/feedback/{id}/promote", requestId), Map.of())
                        .header(HttpHeaders.AUTHORIZATION, memberAuth).header(WORKSPACE_HEADER, first))
                .andExpect(status().isForbidden());
        http.perform(json(post("/api/feedback/{id}/promote", requestId), Map.of())
                        .header(HttpHeaders.AUTHORIZATION, memberAuth).header(WORKSPACE_HEADER, second))
                .andExpect(status().isOk()).andExpect(jsonPath("$.id").value(submittedFeature))
                .andExpect(jsonPath("$.status").value("PLANNED"));
        http.perform(json(post("/api/feedback/{id}/promote", requestId), Map.of())
                        .header(HttpHeaders.AUTHORIZATION, memberAuth).header(WORKSPACE_HEADER, second))
                .andExpect(status().isConflict());
        updateStatus(memberAuth, second, submittedFeature, "IN_PROGRESS");
        updateStatus(memberAuth, second, submittedFeature, "COMPLETED");
        http.perform(json(post("/api/features/{id}/release", submittedFeature), Map.of("notes", "Release notes for the customer idea"))
                        .header(HttpHeaders.AUTHORIZATION, memberAuth).header(WORKSPACE_HEADER, second))
                .andExpect(status().isOk()).andExpect(jsonPath("$.releasedAt").isNotEmpty());
        http.perform(get("/api/features/changelog").param("companyId", Long.toString(second)))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].releaseNotes").value("Release notes for the customer idea"));
        http.perform(get("/api/notifications").header(HttpHeaders.AUTHORIZATION, outsiderAuth))
                .andExpect(status().isOk()).andExpect(jsonPath("$[*].type", hasItem("RELEASE_PUBLISHED")));
    }

    private void register(String email) throws Exception {
        http.perform(json(post("/api/auth/register"), Map.of("name", "Workspace tester", "email", email, "password", password)))
                .andExpect(status().isOk());
    }

    private void verifyEmail(String email) throws Exception {
        ArgumentCaptor<String> token = ArgumentCaptor.forClass(String.class);
        verify(mail).sendVerificationEmail(eq(email), token.capture());
        http.perform(json(post("/api/auth/verify-email"), Map.of("token", token.getValue()))).andExpect(status().isOk());
    }

    private JsonNode login(String email) throws Exception {
        return body(http.perform(json(post("/api/auth/login"), Map.of("email", email, "password", password)))
                .andExpect(status().isOk()).andReturn());
    }

    private String authorization(JsonNode account) {
        return "Bearer " + account.get("token").asText();
    }

    private long create(String token, String name, String slug) throws Exception {
        return body(http.perform(json(post("/api/workspaces"), Map.of("name", name, "slug", slug))
                .header(HttpHeaders.AUTHORIZATION, token)).andExpect(status().isCreated()).andReturn()).get("id").asLong();
    }

    private void invite(String token, long companyId, String email, String role) throws Exception {
        http.perform(json(post("/api/workspaces/{id}/invitations", companyId), Map.of("email", email, "role", role))
                .header(HttpHeaders.AUTHORIZATION, token)).andExpect(status().isAccepted());
    }

    private org.springframework.test.web.servlet.ResultActions accept(String token, String invitation) throws Exception {
        return http.perform(json(post("/api/workspaces/invitations/accept"), Map.of("token", invitation))
                .header(HttpHeaders.AUTHORIZATION, token));
    }

    private long addFeature(String token, long workspaceId) throws Exception {
        return body(http.perform(json(post("/api/features"), Map.of("title", "Roadmap request", "description", "Example roadmap item"))
                        .header(HttpHeaders.AUTHORIZATION, token).header(WORKSPACE_HEADER, workspaceId))
                .andExpect(status().isOk()).andReturn()).get("id").asLong();
    }

    private void updateStatus(String token, long workspaceId, long featureId, String state) throws Exception {
        http.perform(put("/api/features/{id}/status", featureId).param("status", state)
                        .header(HttpHeaders.AUTHORIZATION, token).header(WORKSPACE_HEADER, workspaceId))
                .andExpect(status().isOk());
    }

    private MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder request, Map<String, ?> values) throws Exception {
        return request.contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(values));
    }

    private JsonNode body(MvcResult response) throws Exception {
        return json.readTree(response.getResponse().getContentAsString());
    }
}
