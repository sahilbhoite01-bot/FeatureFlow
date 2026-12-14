package com.example.productfeedback.service;

import com.example.productfeedback.model.Bookmark;
import com.example.productfeedback.model.Feature;
import com.example.productfeedback.repository.BookmarkRepository;
import com.example.productfeedback.repository.FeatureRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BookmarkService {

    private final BookmarkRepository bookmarkRepository;
    private final FeatureRepository featureRepository;

    public BookmarkService(BookmarkRepository bookmarkRepository, FeatureRepository featureRepository) {
        this.bookmarkRepository = bookmarkRepository;
        this.featureRepository = featureRepository;
    }

    public List<Feature> getBookmarkedFeatures(Long userId) {
        List<Long> featureIds = bookmarkRepository.findByUserIdAndPersonalAccountTrue(userId).stream()
                .map(Bookmark::getFeatureId)
                .collect(Collectors.toList());
        return featureRepository.findAllById(featureIds);
    }

    public List<Long> getBookmarkedIds(Long userId) {
        return bookmarkRepository.findByUserIdAndPersonalAccountTrue(userId).stream()
                .map(Bookmark::getFeatureId)
                .collect(Collectors.toList());
    }

    @Transactional
    public String toggleBookmark(Long userId, Long featureId) {
        if (bookmarkRepository.existsByUserIdAndFeatureIdAndPersonalAccountTrue(userId, featureId)) {
            bookmarkRepository.deleteByUserIdAndFeatureIdAndPersonalAccountTrue(userId, featureId);
            return "Bookmark removed";
        } else {
            bookmarkRepository.save(new Bookmark(userId, featureId));
            return "Bookmarked";
        }
    }
}
