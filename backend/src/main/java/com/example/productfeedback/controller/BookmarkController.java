package com.example.productfeedback.controller;

import com.example.productfeedback.model.Feature;
import com.example.productfeedback.service.BookmarkService;
import com.example.productfeedback.security.AccountPrincipal;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookmarks")
public class BookmarkController {

    private final BookmarkService bookmarkService;
    public BookmarkController(BookmarkService bookmarkService) {
        this.bookmarkService = bookmarkService;
    }

    @GetMapping
    public List<Feature> getBookmarks(@AuthenticationPrincipal AccountPrincipal actor) {
        return bookmarkService.getBookmarkedFeatures(actor.requireUserId());
    }

    @GetMapping("/ids")
    public List<Long> getBookmarkedIds(@AuthenticationPrincipal AccountPrincipal actor) {
        return bookmarkService.getBookmarkedIds(actor.requireUserId());
    }

    @PostMapping("/{featureId}")
    public Map<String, Object> toggleBookmark(@PathVariable Long featureId,
                                              @AuthenticationPrincipal AccountPrincipal actor) {
        String message = bookmarkService.toggleBookmark(actor.requireUserId(), featureId);
        return Map.of("success", true, "message", message);
    }
}
