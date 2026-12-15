package com.example.productfeedback.model;

import java.time.LocalDateTime;

public class Notification {

    private Long id;

    private Long userId;
    private boolean personalAccount;
    private String type;
    private String title;
    private String message;
    private Long featureId;

    private boolean read;

    private LocalDateTime createdAt;

    public Notification() {
        this.createdAt = LocalDateTime.now();
        this.read = false;
    }

    public Notification(Long userId, String type, String title, String message, Long featureId) {
        this();
        this.userId = userId;
        this.personalAccount = true;
        this.type = type;
        this.title = title;
        this.message = message;
        this.featureId = featureId;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public boolean belongsToPersonalAccount() { return personalAccount; }
    public void setPersonalAccount(boolean personalAccount) { this.personalAccount = personalAccount; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public Long getFeatureId() { return featureId; }
    public void setFeatureId(Long featureId) { this.featureId = featureId; }
    public boolean isRead() { return read; }
    public void setRead(boolean read) { this.read = read; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
