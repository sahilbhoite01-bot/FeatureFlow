package com.example.productfeedback.controller;

import com.example.productfeedback.service.AuditService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/audit-logs")
@PreAuthorize("hasAnyAuthority('ADMIN', 'SUPER_ADMIN')")
public class AuditController {

    private final AuditService auditService;

    public AuditController(AuditService auditService) {
        this.auditService = auditService;
    }

    @GetMapping
    public ResponseEntity<?> getAuditLogs() {
        return ResponseEntity.ok(Map.of(
            "success", true,
            "logs", auditService.getRecentLogs()
        ));
    }
}
