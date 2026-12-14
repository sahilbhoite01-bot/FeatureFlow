package com.example.productfeedback.service;

import com.example.productfeedback.model.AuditLog;
import com.example.productfeedback.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void log(String action, String entityType, Long entityId,
                    Long performedBy, String userEmail, String details, String changes) {
        AuditLog log = new AuditLog(action, entityType, entityId,
                performedBy, userEmail, details, changes);
        auditLogRepository.save(log);
    }

    public List<AuditLog> getRecentLogs() {
        return auditLogRepository.findByOrderByCreatedAtDesc();
    }
}
