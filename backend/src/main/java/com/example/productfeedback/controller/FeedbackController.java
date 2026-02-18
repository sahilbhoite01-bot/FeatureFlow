package com.example.productfeedback.controller;

import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {

    private static final Map<Long, Map<String, Object>> feedbackStore = new HashMap<>();

    static {
        Map<String, Object> f1 = new HashMap<>();
        f1.put("id", 1L);
        f1.put("title", "Login issue");
        f1.put("description", "Users cannot login using Google.");
        feedbackStore.put(1L, f1);

        Map<String, Object> f2 = new HashMap<>();
        f2.put("id", 2L);
        f2.put("title", "UI bug");
        f2.put("description", "Navbar overlaps content.");
        feedbackStore.put(2L, f2);
    }

    @GetMapping("/search")
    public List<Map<String, Object>> search(@RequestParam String q) {
        List<Map<String, Object>> results = new ArrayList<>();

        for (Map<String, Object> item : feedbackStore.values()) {
            String title = item.get("title").toString().toLowerCase();
            String desc = item.get("description").toString().toLowerCase();

            if (title.contains(q.toLowerCase()) || desc.contains(q.toLowerCase())) {
                results.add(item);
            }
        }

        return results;
    }

    @GetMapping("/{id}")
    public Map<String, Object> getById(@PathVariable Long id) {
        return feedbackStore.get(id);
    }
}
