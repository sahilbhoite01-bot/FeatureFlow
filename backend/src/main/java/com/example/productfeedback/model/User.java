package com.example.productfeedback.model;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;
import java.io.Serializable;

@Entity
@Table(name = "users")
public class User implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(unique = true)
    private String email;
    private boolean emailVerified;

    private String googleSubject;

    private String password;

    private String role;

    private String bio;

    private String avatar;

    private Boolean notifEmailUpdates;

    private Boolean notifPush;

    private Boolean notifWeeklyDigest;

    private Boolean notifMentions;

    public User() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public boolean isEmailVerified() { return emailVerified; }
    public void setEmailVerified(boolean emailVerified) { this.emailVerified = emailVerified; }

    @JsonIgnore
    public String getGoogleSubject() { return googleSubject; }
    public void setGoogleSubject(String googleSubject) { this.googleSubject = googleSubject; }

    @JsonIgnore
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }

    public String getAvatar() { return avatar; }
    public void setAvatar(String avatar) { this.avatar = avatar; }

    public Boolean getNotifEmailUpdates() { return notifEmailUpdates; }
    public void setNotifEmailUpdates(Boolean notifEmailUpdates) { this.notifEmailUpdates = notifEmailUpdates; }

    public Boolean getNotifPush() { return notifPush; }
    public void setNotifPush(Boolean notifPush) { this.notifPush = notifPush; }

    public Boolean getNotifWeeklyDigest() { return notifWeeklyDigest; }
    public void setNotifWeeklyDigest(Boolean notifWeeklyDigest) { this.notifWeeklyDigest = notifWeeklyDigest; }

    public Boolean getNotifMentions() { return notifMentions; }
    public void setNotifMentions(Boolean notifMentions) { this.notifMentions = notifMentions; }
}
