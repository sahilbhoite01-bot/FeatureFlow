package com.example.productfeedback.ai;

import com.example.productfeedback.ai.AiController.ChatRole;
import com.example.productfeedback.ai.AiController.ChatTurn;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.jsonPath;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServiceUnavailable;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class OpenAiChatClientTests {
    private final RestClient.Builder builder = RestClient.builder().baseUrl("https://api.openai.com");
    private final MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();

    @Test
    void sendsBoundedContextAndExtractsGeneratedText() {
        server.expect(requestTo("https://api.openai.com/v1/responses"))
                .andExpect(header(HttpHeaders.AUTHORIZATION, "Bearer test-only"))
                .andExpect(jsonPath("$.model").value("gpt-5.4-mini"))
                .andExpect(jsonPath("$.store").value(false))
                .andExpect(jsonPath("$.max_output_tokens").value(420))
                .andExpect(jsonPath("$.input[0].role").value("assistant"))
                .andExpect(jsonPath("$.input[1].content").value("How do I get there?"))
                .andRespond(withSuccess("""
                        {"status":"completed","output":[{"type":"reasoning"},
                          {"type":"message","content":[{"type":"output_text","text":"Open Workspaces."}]}]}
                        """, MediaType.APPLICATION_JSON));
        var client = new OpenAiChatClient(builder.build(), "test-only", "gpt-5.4-mini", 1);

        assertThat(client.answer("How do I get there?",
                List.of(new ChatTurn(ChatRole.ASSISTANT, "Look in your workspace.")), "Product guide"))
                .contains("Open Workspaces.");
        assertThat(client.answer("One more question", List.of(), "Product guide")).isEmpty();
        server.verify();
    }

    @Test
    void leavesBuiltInHelpAvailableWithoutAKeyOrDuringAnOutage() {
        var disabled = new OpenAiChatClient(builder.build(), "", "gpt-5.4-mini", 10);
        assertThat(disabled.answer("Help", List.of(), "Product guide")).isEmpty();

        server.expect(requestTo("https://api.openai.com/v1/responses")).andRespond(withServiceUnavailable());
        var client = new OpenAiChatClient(builder.build(), "test-only", "gpt-5.4-mini", 10);
        assertThat(client.answer("Help", List.of(), "Product guide")).isEmpty();
        server.verify();
    }
}
