package com.stocksense.service;

import com.stocksense.entity.AuditLog;
import com.stocksense.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void logAction(Long userId, String userName, String action, String entityType, Long entityId, String oldValue, String newValue) {
        AuditLog log = new AuditLog(
                userId != null ? userId : 0L,
                userName != null ? userName : "SYSTEM",
                action,
                entityType,
                entityId,
                oldValue,
                newValue
        );
        auditLogRepository.save(log);
    }

    public List<AuditLog> getAllLogs() {
        return auditLogRepository.findAllByOrderByTimestampDesc();
    }
}
