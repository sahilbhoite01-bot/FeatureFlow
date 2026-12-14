package com.example.productfeedback.model;

import jakarta.persistence.*;

@Entity
@Table(name = "feature_subscriptions")
public class FeatureSubscription {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;
    private boolean personalAccount;
    private Long featureId;

    public FeatureSubscription() {}

    public FeatureSubscription(Long userId, Long featureId) {
        this.userId = userId;
        this.personalAccount = true;
        this.featureId = featureId;
    }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public Long getFeatureId() { return featureId; }
    public void setFeatureId(Long featureId) { this.featureId = featureId; }
}
