package com.example.productfeedback.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "feedback")
public class Feedback {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    @Column(length = 2000)
    private String description;

    private String category; // Bug, Feature, Improvement

    private String status; // Open, In Progress, Resolved

    private int votes = 0;

    private Long userId;

    private Long companyId;
    private Long featureId;
    private java.time.Instant promotedAt;

    private LocalDateTime createdAt;

    public Long getFeatureId() { return featureId; }
    public void setFeatureId(Long featureId) { this.featureId = featureId; }
    public java.time.Instant getPromotedAt() { return promotedAt; }
    public void setPromotedAt(java.time.Instant promotedAt) { this.promotedAt = promotedAt; }

    public Feedback() {
        this.createdAt = LocalDateTime.now();
        this.status = "Open";
    }

    // Getters & Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public int getVotes() { return votes; }
    public void setVotes(int votes) { this.votes = votes; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getCompanyId() { return companyId; }
    public void setCompanyId(Long companyId) { this.companyId = companyId; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
