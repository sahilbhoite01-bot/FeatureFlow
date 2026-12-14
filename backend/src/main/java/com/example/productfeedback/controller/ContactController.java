package com.example.productfeedback.controller;

import com.example.productfeedback.dto.ContactRequest;
import com.example.productfeedback.service.EmailService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private final EmailService mail;

    public ContactController(EmailService mail) {
        this.mail = mail;
    }

    @PostMapping
    public ResponseEntity<?> submitContact(@Valid @RequestBody ContactRequest request) {
        if (!mail.sendSupportMessage(request.getName(), request.getEmail(), request.getSubject(), request.getMessage())) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Support messaging is unavailable. Please try again later.");
        }

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Thank you for your message. We will get back to you soon."
        ));
    }
}
