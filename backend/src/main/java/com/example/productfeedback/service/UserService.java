package com.example.productfeedback.service;

import com.example.productfeedback.model.Comment;
import com.example.productfeedback.model.Feature;
import com.example.productfeedback.model.Notification;
import com.example.productfeedback.model.User;
import com.example.productfeedback.model.Vote;
import com.example.productfeedback.repository.CommentRepository;
import com.example.productfeedback.repository.AuthSessionRepository;
import com.example.productfeedback.repository.FeatureRepository;
import com.example.productfeedback.repository.NotificationRepository;
import com.example.productfeedback.repository.UserRepository;
import com.example.productfeedback.repository.VoteRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final FeatureRepository featureRepository;
    private final VoteRepository voteRepository;
    private final CommentRepository commentRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthSessionRepository sessions;
    private final WorkspaceService workspaces;
    private final EmailVerificationService verification;

    public UserService(UserRepository userRepository,
                       FeatureRepository featureRepository,
                       VoteRepository voteRepository,
                       CommentRepository commentRepository,
                       NotificationRepository notificationRepository,
                       PasswordEncoder passwordEncoder, AuthSessionRepository sessions,
                       WorkspaceService workspaces, EmailVerificationService verification) {
        this.userRepository = userRepository;
        this.featureRepository = featureRepository;
        this.voteRepository = voteRepository;
        this.commentRepository = commentRepository;
        this.notificationRepository = notificationRepository;
        this.passwordEncoder = passwordEncoder;
        this.sessions = sessions;
        this.workspaces = workspaces;
        this.verification = verification;
    }

    public User getById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public User getProfile(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @Transactional
    public User updateProfile(String email, String name, String newEmail, String bio, String avatar) {
        User user = getProfile(email);
        if (name != null) user.setName(name);
        if (newEmail != null && !newEmail.equals(email)) {
            if (userRepository.findByEmail(newEmail).isPresent()) {
                throw new RuntimeException("Email already in use");
            }
            user.setEmail(newEmail);
            user.setEmailVerified(false);
            verification.issue(user);
        }
        if (bio != null) user.setBio(bio);
        if (avatar != null) user.setAvatar(avatar);
        return userRepository.save(user);
    }

    @Transactional
    public void changePassword(String email, String currentPassword, String newPassword) {
        User user = getProfile(email);
        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        sessions.revokeByUserId(user.getId());
    }

    @Transactional
    public void deleteAccount(String email) {
        deletePersonalAccount(getProfile(email));
    }

    @Transactional
    public void deleteAccountById(Long userId) {
        deletePersonalAccount(getById(userId));
    }

    private void deletePersonalAccount(User user) {
        Long uid = user.getId();
        workspaces.requireOwnerHandoff(uid);
        sessions.revokeByUserId(uid);
        voteRepository.deleteByUserId(uid);
        commentRepository.deleteByUserId(uid);
        notificationRepository.deleteByUserIdAndPersonalAccountTrue(uid);
        userRepository.delete(user);
    }

    public Map<String, Boolean> getNotificationPrefs(String email) {
        User user = getProfile(email);
        Map<String, Boolean> prefs = new HashMap<>();
        prefs.put("emailUpdates", user.getNotifEmailUpdates() != null && user.getNotifEmailUpdates());
        prefs.put("pushNotifications", user.getNotifPush() != null && user.getNotifPush());
        prefs.put("weeklyDigest", user.getNotifWeeklyDigest() != null && user.getNotifWeeklyDigest());
        prefs.put("mentionAlert", user.getNotifMentions() != null && user.getNotifMentions());
        return prefs;
    }

    @Transactional
    public void updateNotificationPrefs(String email, Map<String, Boolean> prefs) {
        User user = getProfile(email);
        if (prefs.containsKey("emailUpdates")) user.setNotifEmailUpdates(prefs.get("emailUpdates"));
        if (prefs.containsKey("pushNotifications")) user.setNotifPush(prefs.get("pushNotifications"));
        if (prefs.containsKey("weeklyDigest")) user.setNotifWeeklyDigest(prefs.get("weeklyDigest"));
        if (prefs.containsKey("mentionAlert")) user.setNotifMentions(prefs.get("mentionAlert"));
        userRepository.save(user);
    }

    public List<Map<String, Object>> getSubmissions(String email) {
        User user = getProfile(email);
        List<Feature> features = featureRepository.findByUserIdAndPersonalAuthorTrue(user.getId());
        List<Map<String, Object>> result = new ArrayList<>();
        for (Feature f : features) {
            Map<String, Object> m = new HashMap<>();
            m.put("id", f.getId());
            m.put("title", f.getTitle());
            m.put("description", f.getDescription());
            m.put("category", f.getCategory());
            m.put("status", f.getStatus());
            m.put("priority", f.getPriority());
            m.put("votes", f.getVotes());
            m.put("createdAt", f.getCreatedAt());
            result.add(m);
        }
        return result;
    }

    public List<Map<String, Object>> getLeaderboard() {
        List<Feature> allFeatures = featureRepository.findAll();
        Map<Long, Map<String, Object>> userStats = new HashMap<>();

        for (Feature f : allFeatures) {
            Long uid = f.getUserId();
            if (uid == null || !f.isPersonalAuthor()) continue;
            userStats.putIfAbsent(uid, new HashMap<>());
            Map<String, Object> stat = userStats.get(uid);
            stat.put("userId", uid);
            stat.put("totalVotes", ((Number) stat.getOrDefault("totalVotes", 0)).intValue() + f.getVotes());
            stat.put("totalFeatures", ((Number) stat.getOrDefault("totalFeatures", 0)).intValue() + 1);
        }

        List<Map<String, Object>> result = new ArrayList<>(userStats.values());
        result.sort((a, b) -> ((Number) b.get("totalVotes")).intValue() - ((Number) a.get("totalVotes")).intValue());

        for (Map<String, Object> stat : result) {
            Long uid = (Long) stat.get("userId");
            userRepository.findById(uid).ifPresent(u -> {
                stat.put("name", u.getName());
            });
        }

        return result;
    }

    public List<Map<String, Object>> getActivity(String email) {
        User user = getProfile(email);
        Long uid = user.getId();
        List<Map<String, Object>> activities = new ArrayList<>();

        List<Vote> votes = voteRepository.findByUserId(uid);
        for (Vote v : votes) {
            Map<String, Object> m = new HashMap<>();
            m.put("type", "vote");
            m.put("featureId", v.getFeatureId());
            m.put("timestamp", v.getCreatedAt());
            activities.add(m);
        }

        List<Comment> comments = commentRepository.findByUserId(uid);
        for (Comment c : comments) {
            if (!Objects.equals(c.getUserEmail(), user.getEmail())) continue;
            Map<String, Object> m = new HashMap<>();
            m.put("type", "comment");
            m.put("featureId", c.getFeatureId());
            m.put("content", c.getContent());
            m.put("timestamp", c.getCreatedAt());
            activities.add(m);
        }

        activities.sort((a, b) -> {
            Comparable ca = (Comparable) a.get("timestamp");
            Comparable cb = (Comparable) b.get("timestamp");
            if (ca == null || cb == null) return 0;
            return cb.compareTo(ca);
        });

        return activities;
    }
}
