package com.example.productfeedback.ai;

import com.example.productfeedback.ai.AiController.ChatTurn;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import tools.jackson.databind.JsonNode;

import java.net.http.HttpClient;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

@Component
class OpenAiChatClient {
    private static final Logger log = LoggerFactory.getLogger(OpenAiChatClient.class);
    private static final String INSTRUCTIONS = """
            You are the FeatureFlow product-help assistant. Answer questions about using FeatureFlow
            in the language the visitor uses. Keep your answers short and use plain text.
            Use the product guide below for factual claims about FeatureFlow. You have no access to
            customer accounts, workspace records, or live roadmap data. For questions that need
            access to those records or the support team, direct the visitor to the appropriate page.
            Never request passwords, credentials, or personal information.

            FeatureFlow product guide:
            """;
    private final RestClient client;
    private final String apiKey;
    private final String model;
    private final int dailyLimit;
    private long minute;
    private long day;
    private int minuteRequests;
    private int dailyRequests;

    @Autowired
    OpenAiChatClient(@Value("${OPENAI_API_KEY:}") String apiKey,
                     @Value("${OPENAI_MODEL:gpt-5.4-mini}") String model,
                     @Value("${OPENAI_CHAT_DAILY_LIMIT:300}") int dailyLimit) {
        this(createClient(), apiKey, model, dailyLimit);
    }

    OpenAiChatClient(RestClient client, String apiKey, String model, int dailyLimit) {
        this.client = client;
        this.apiKey = apiKey.strip();
        this.model = model;
        this.dailyLimit = dailyLimit;
    }

    Optional<String> answer(String message, List<ChatTurn> history, String productGuide) {
        if (apiKey.isBlank() || !reserveRequest()) return Optional.empty();

        var input = new ArrayList<Map<String, String>>(history.size() + 1);
        for (ChatTurn turn : history) {
            input.add(Map.of("role", turn.role().name().toLowerCase(Locale.ROOT), "content", turn.text()));
        }
        input.add(Map.of("role", "user", "content", message));

        try {
            JsonNode result = client.post().uri("/v1/responses")
                    .headers(headers -> headers.setBearerAuth(apiKey))
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("model", model, "input", input, "instructions", INSTRUCTIONS + productGuide,
                            "max_output_tokens", 420, "store", false))
                    .retrieve().body(JsonNode.class);
            return readAnswer(result);
        } catch (RestClientResponseException failure) {
            log.warn("OpenAI chat request returned status {}", failure.getStatusCode().value());
        } catch (RestClientException failure) {
            log.warn("OpenAI chat request failed ({})", failure.getClass().getSimpleName());
        }
        return Optional.empty();
    }

    private static Optional<String> readAnswer(JsonNode result) {
        if (result == null || !"completed".equals(result.path("status").asString())) return Optional.empty();

        var parts = new ArrayList<String>();
        for (JsonNode item : result.path("output")) {
            if (!"message".equals(item.path("type").asString())) continue;
            for (JsonNode part : item.path("content")) {
                if ("output_text".equals(part.path("type").asString())) {
                    String text = part.path("text").asString();
                    if (!text.isBlank()) parts.add(text.strip());
                }
            }
        }
        return parts.isEmpty() ? Optional.empty() : Optional.of(String.join("\n", parts));
    }

    private synchronized boolean reserveRequest() {
        long currentMinute = Instant.now().getEpochSecond() / 60;
        long currentDay = currentMinute / 1440;
        if (currentMinute != minute) {
            minute = currentMinute;
            minuteRequests = 0;
        }
        if (currentDay != day) {
            day = currentDay;
            dailyRequests = 0;
        }
        if (minuteRequests >= 12 || dailyRequests >= dailyLimit) return false;
        minuteRequests++;
        dailyRequests++;
        return true;
    }

    private static RestClient createClient() {
        var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(3)).build());
        factory.setReadTimeout(Duration.ofSeconds(15));
        return RestClient.builder().baseUrl("https://api.openai.com").requestFactory(factory).build();
    }
}
