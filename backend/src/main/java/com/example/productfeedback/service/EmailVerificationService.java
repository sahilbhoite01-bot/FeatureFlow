package com.example.productfeedback.service;

import com.example.productfeedback.model.EmailVerification;
import com.example.productfeedback.model.User;
import com.example.productfeedback.repository.EmailVerificationRepository;
import com.example.productfeedback.repository.UserRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class EmailVerificationService {
    private final UserRepository users;
    private final EmailVerificationRepository records;
    private final EmailService mail;
    private final ApplicationEventPublisher events;

    public EmailVerificationService(UserRepository users, EmailVerificationRepository records,
                                    EmailService mail, ApplicationEventPublisher events) {
        this.users = users;
        this.records = records;
        this.mail = mail;
        this.events = events;
    }

    @Transactional
    public void resend(String email) {
        users.findByEmail(email).filter(user -> !user.isEmailVerified()).ifPresent(this::issue);
    }

    @Transactional
    public void issue(User user) {
        String token = SessionService.newToken();
        records.save(new EmailVerification(user.getId(), SessionService.hashToken(token), user.getEmail(),
                Instant.now().plus(24, ChronoUnit.HOURS)));
        events.publishEvent(new VerificationMail(user.getEmail(), token));
    }

    @Transactional
    public void verify(String token) {
        if (token.length() != 43) throw invalidLink();
        EmailVerification record = records.findByTokenHash(SessionService.hashToken(token))
                .filter(candidate -> !candidate.isExpired())
                .orElseThrow(EmailVerificationService::invalidLink);
        User user = users.findById(record.getUserId()).filter(candidate -> candidate.getEmail().equals(record.getEmail()))
                .orElseThrow(EmailVerificationService::invalidLink);
        user.setEmailVerified(true);
        records.delete(record);
    }

    @TransactionalEventListener
    public void send(VerificationMail event) {
        mail.sendVerificationEmail(event.email(), event.token());
    }

    private static ResponseStatusException invalidLink() {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired verification link");
    }

    public record VerificationMail(String email, String token) {}
}
