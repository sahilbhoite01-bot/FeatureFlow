package com.example.productfeedback.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    @Value("${app.base-url:http://localhost:3000}")
    private String baseUrl;

    @Value("${app.mail.from:no-reply@featureflow.test}")
    private String from;

    @Value("${app.support-email:}")
    private String supportEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendPasswordResetEmail(String to, String token) {
        String resetUrl = link("/reset-password", token);
        String subject = "Password Reset Request";
        String text = "Click the link below to reset your password:\n\n" + resetUrl
                + "\n\nThis link will expire in 1 hour.\nIf you did not request this, please ignore this email.";

        deliver(to, subject, text);
    }

    public void sendVerificationEmail(String to, String token) {
        deliver(to, "Verify your FeatureFlow email",
                "Verify your email to create or join a workspace. This link expires in 24 hours.\n\n"
                        + link("/verify-email", token));
    }

    public void sendWorkspaceInvitation(String to, String token) {
        deliver(to, "Workspace invitation",
                "Sign in with this email address and accept the workspace invitation. This link expires in 48 hours.\n\n"
                        + link("/accept-invitation", token));
    }

    public boolean sendSupportMessage(String name, String replyTo, String subject, String content) {
        if (supportEmail.isBlank()) return false;
        return deliver(supportEmail, "FeatureFlow support: " + subject.replaceAll("[\\r\\n]", " ").strip(),
                "From: " + name + "\n\n" + content, replyTo);
    }

    private String link(String path, String token) {
        return baseUrl.replaceFirst("/+$", "") + path + "?token=" + token;
    }

    private void deliver(String to, String subject, String text) {
        deliver(to, subject, text, null);
    }

    private boolean deliver(String to, String subject, String text, String replyTo) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(from);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(text);
            if (replyTo != null) message.setReplyTo(replyTo);
            mailSender.send(message);
            return true;
        } catch (Exception e) {
            log.warn("Transactional email delivery failed: {}", e.getClass().getSimpleName());
            return false;
        }
    }
}
