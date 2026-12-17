package com.example.productfeedback.service;

import com.example.productfeedback.model.PasswordResetToken;
import com.example.productfeedback.model.User;
import com.example.productfeedback.repository.PasswordResetTokenRepository;
import com.example.productfeedback.repository.AuthSessionRepository;
import com.example.productfeedback.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final PasswordResetTokenRepository resetTokenRepository;
    private final EmailService emailService;
    private final AuthSessionRepository sessions;
    private final EmailVerificationService verification;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       PasswordResetTokenRepository resetTokenRepository,
                       EmailService emailService,
                       AuthSessionRepository sessions, EmailVerificationService verification) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.resetTokenRepository = resetTokenRepository;
        this.emailService = emailService;
        this.sessions = sessions;
        this.verification = verification;
    }

    @Transactional
    public void register(String name, String email, String password) {

        if (userRepository.findByEmail(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account already exists for that email");
        }

        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));

        verification.issue(userRepository.save(user));
    }

    public User login(String email, String password) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(AuthService::invalidCredentials);

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw invalidCredentials();
        }

        return user;
    }

    @Transactional
    public User loginWithGoogle(GoogleIdentity identity) {
        return userRepository.findByGoogleSubject(identity.subject())
                .map(AuthService::requirePersonalAccount)
                .orElseGet(() -> connectGoogleAccount(identity));
    }

    private User connectGoogleAccount(GoogleIdentity identity) {
        var matches = userRepository.findAllByEmailIgnoreCase(identity.email());
        if (matches.size() > 1) throw googleAccountConflict();

        User user;
        if (matches.isEmpty()) {
            user = new User();
            user.setEmail(identity.email());
            user.setEmailVerified(true);
            user.setName(identity.name());
            user.setPassword(passwordEncoder.encode(SessionService.newToken()));
        } else {
            user = requirePersonalAccount(matches.getFirst());
            if (!user.isEmailVerified() || (user.getGoogleSubject() != null
                    && !user.getGoogleSubject().equals(identity.subject()))) {
                throw googleAccountConflict();
            }
        }

        user.setGoogleSubject(identity.subject());
        return userRepository.saveAndFlush(user);
    }

    private static User requirePersonalAccount(User user) {
        if (!"USER".equals(JwtService.userRole(user))) throw googleAccountConflict();
        return user;
    }

    private static ResponseStatusException googleAccountConflict() {
        return new ResponseStatusException(HttpStatus.CONFLICT);
    }

    public record GoogleIdentity(String subject, String email, String name) {}

    @Transactional
    public void forgotPassword(String email) {
        if (userRepository.findByEmail(email).isEmpty()) return;

        resetTokenRepository.deleteByEmail(email);

        String token = SessionService.newToken();
        PasswordResetToken resetToken = new PasswordResetToken(
                SessionService.hashToken(token), email, LocalDateTime.now().plusHours(1)
        );
        resetTokenRepository.save(resetToken);

        emailService.sendPasswordResetEmail(email, token);
    }

    @Transactional
    public void resetPassword(String token, String newPassword) {
        if (token.length() != 43) throw invalidReset();
        PasswordResetToken resetToken = resetTokenRepository.findByToken(SessionService.hashToken(token))
                .orElseThrow(AuthService::invalidReset);

        if (resetToken.isUsed()) {
            throw invalidReset();
        }

        if (resetToken.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw invalidReset();
        }

        User user = userRepository.findByEmail(resetToken.getEmail())
                .orElseThrow(AuthService::invalidReset);

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        sessions.revokeByUserId(user.getId());

        resetToken.setUsed(true);
        resetTokenRepository.save(resetToken);
    }

    private static ResponseStatusException invalidCredentials() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
    }

    private static ResponseStatusException invalidReset() {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired reset link");
    }
}
