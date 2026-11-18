package com.warrantyradar.audit;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AuditService {
    private static final Logger log = LoggerFactory.getLogger(AuditService.class);

    @Autowired(required = false)
    private AuditEventRepository repository;

    private final Map<String, List<AuditEvent>> memoryStore = new ConcurrentHashMap<>();

    public AuditEvent record(String caseId, String organizationId, String eventType,
                             String actor, String description, Map<String, Object> metadata) {
        AuditEvent event = new AuditEvent(caseId, organizationId, eventType, actor, description, metadata);
        event.setId(UUID.randomUUID().toString());
        event.setTimestamp(Instant.now());

        try {
            if (repository != null) {
                return repository.save(event);
            }
        } catch (Exception e) {
            log.warn("MongoDB unavailable for audit event, using memory store: {}", e.getMessage());
        }

        memoryStore.computeIfAbsent(caseId, k -> Collections.synchronizedList(new ArrayList<>())).add(event);
        return event;
    }

    public List<AuditEvent> getCaseAuditTrail(String caseId) {
        try {
            if (repository != null) {
                List<AuditEvent> list = repository.findByCaseIdOrderByTimestampAsc(caseId);
                if (list != null && !list.isEmpty()) return list;
            }
        } catch (Exception e) {
            log.warn("MongoDB unavailable for audit trail: {}", e.getMessage());
        }
        return memoryStore.getOrDefault(caseId, Collections.emptyList());
    }

    public List<AuditEvent> getOrgAuditTrail(String orgId) {
        String effectiveOrg = (orgId != null && !orgId.isBlank()) ? orgId : "org-demo";
        try {
            if (repository != null) {
                List<AuditEvent> list = repository.findByOrganizationIdOrderByTimestampDesc(effectiveOrg);
                if (list != null && !list.isEmpty()) return list;
            }
        } catch (Exception e) {
            log.warn("MongoDB unavailable for org audit trail: {}", e.getMessage());
        }
        List<AuditEvent> all = new ArrayList<>();
        memoryStore.values().forEach(all::addAll);
        all.sort((a, b) -> b.getTimestamp().compareTo(a.getTimestamp()));
        return all;
    }
}
