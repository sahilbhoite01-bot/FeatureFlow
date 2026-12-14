package com.example.productfeedback.ai;

import com.example.productfeedback.model.Feedback;
import com.example.productfeedback.service.FeedbackService;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
public class AiTools {

    private final FeedbackService feedbackService;

    public AiTools(FeedbackService feedbackService) {
        this.feedbackService = feedbackService;
    }

    public List<Feedback> getAllFeedback() {
        return feedbackService.getAllFeedback(null);
    }

    public List<Feedback> getTopFeedback() {
        return feedbackService.getAllFeedback(null).stream()
                .sorted((f1, f2) -> Integer.compare(f2.getVotes(), f1.getVotes()))
                .limit(5)
                .collect(Collectors.toList());
    }

    public Map<String, Long> getFeedbackSummary() {
        return feedbackService.getAllFeedback(null).stream()
                .collect(Collectors.groupingBy(Feedback::getStatus, Collectors.counting()));
    }

}
