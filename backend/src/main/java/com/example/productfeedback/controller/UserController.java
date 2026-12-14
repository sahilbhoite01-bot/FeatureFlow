package com.example.productfeedback.controller;

import com.example.productfeedback.model.User;
import com.example.productfeedback.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getProfile(Authentication auth) {
        try {
            String email = auth.getName();
            User user = userService.getProfile(email);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(Authentication auth, @RequestBody Map<String, String> body) {
        try {
            String email = auth.getName();
            User user = userService.updateProfile(
                email,
                body.get("name"),
                body.get("email"),
                body.get("bio"),
                body.get("avatar")
            );
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/password")
    public ResponseEntity<?> changePassword(Authentication auth, @RequestBody Map<String, String> body) {
        try {
            String email = auth.getName();
            userService.changePassword(
                email,
                body.get("currentPassword"),
                body.get("newPassword")
            );
            return ResponseEntity.ok(Map.of("success", true, "message", "Password updated"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/account")
    public ResponseEntity<?> deleteAccount(Authentication auth) {
        try {
            String email = auth.getName();
            userService.deleteAccount(email);
            return ResponseEntity.ok(Map.of("success", true, "message", "Account deleted"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/notifications/prefs")
    public ResponseEntity<?> getNotificationPrefs(Authentication auth) {
        try {
            String email = auth.getName();
            return ResponseEntity.ok(userService.getNotificationPrefs(email));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/notifications/prefs")
    public ResponseEntity<?> updateNotificationPrefs(Authentication auth, @RequestBody Map<String, Boolean> body) {
        try {
            String email = auth.getName();
            userService.updateNotificationPrefs(email, body);
            return ResponseEntity.ok(Map.of("success", true));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/submissions")
    public ResponseEntity<?> getSubmissions(Authentication auth) {
        try {
            String email = auth.getName();
            return ResponseEntity.ok(userService.getSubmissions(email));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{id}/brief")
    public ResponseEntity<?> getUserBrief(@PathVariable Long id) {
        try {
            var user = userService.getById(id);
            return ResponseEntity.ok(Map.of(
                "id", user.getId(),
                "name", user.getName()
            ));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<?> getLeaderboard() {
        return ResponseEntity.ok(userService.getLeaderboard());
    }

    @GetMapping("/activity")
    public ResponseEntity<?> getActivity(Authentication auth) {
        try {
            String email = auth.getName();
            return ResponseEntity.ok(userService.getActivity(email));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
