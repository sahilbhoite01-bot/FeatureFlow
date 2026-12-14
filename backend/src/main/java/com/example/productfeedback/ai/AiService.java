package com.example.productfeedback.ai;

import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

@Service
public class AiService {

    private final AiTools aiTools;

    public AiService(AiTools aiTools) {
        this.aiTools = aiTools;
    }

    @Cacheable(value = "aiResponses", key = "#message")
    public String chat(String message) {
        var summary = aiTools.getFeedbackSummary();
        var topFeedback = aiTools.getTopFeedback();

        if (topFeedback.isEmpty()) {
            return "No feedback has been submitted yet. Once users add feedback, I can summarize trends and top requests.";
        }

        String topItems = topFeedback.stream()
                .map(feedback -> feedback.getTitle() + " (" + feedback.getVotes() + " votes)")
                .reduce((left, right) -> left + ", " + right)
                .orElse("none");

        return "Feedback summary: " + summary + ". Top requests: " + topItems + ".";
    }
}
