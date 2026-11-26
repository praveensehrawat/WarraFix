package com.warrafix.audit;

import com.warrafix.config.MongoFallbackGuard;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AuditService {
    private static final Logger log = LoggerFactory.getLogger(AuditService.class);

    @Autowired(required = false)
    private AuditEventRepository repository;

    @Autowired(required = false)
    private MongoFallbackGuard mongoGuard;

    private final Map<String, List<AuditEvent>> memoryStore = new ConcurrentHashMap<>();

    private boolean canQueryMongo() {
        return repository != null && (mongoGuard == null || mongoGuard.isAvailable());
    }

    private void onMongoFailure(String op, Exception e) {
        if (mongoGuard != null) mongoGuard.markOffline();
        log.warn("MongoDB unavailable for {}: {}", op, e.getMessage());
    }

    public AuditService() {
        initSeedAuditEvents();
    }

    private void initSeedAuditEvents() {
        AuditEvent e1 = new AuditEvent("CASE-DEMO-001", "org-demo", "CASE_CREATED", "Rajesh Sharma",
                "Doorstep warranty docket opened for Samsung WA65T4262BW (Bellandur).", Map.of());
        e1.setId("AUD-INIT-01");
        e1.setTimestamp(Instant.now().minus(2, ChronoUnit.HOURS));

        AuditEvent e2 = new AuditEvent("CASE-DEMO-002", "org-demo", "RULE_EVALUATED", "Mohammed Farooq",
                "Motor failure exceeded 10-year manufacturer rule limit (11 yrs).", Map.of());
        e2.setId("AUD-INIT-02");
        e2.setTimestamp(Instant.now().minus(23, ChronoUnit.HOURS));

        memoryStore.computeIfAbsent(e1.getCaseId(), k -> Collections.synchronizedList(new ArrayList<>())).add(e1);
        memoryStore.computeIfAbsent(e2.getCaseId(), k -> Collections.synchronizedList(new ArrayList<>())).add(e2);
    }

    public List<AuditEvent> getSeedAuditEvents() {
        List<AuditEvent> all = new ArrayList<>();
        memoryStore.values().forEach(all::addAll);
        return all;
    }

    public AuditEvent record(String caseId, String organizationId, String eventType,
                             String actor, String description, Map<String, Object> metadata) {
        String effectiveOrg = (organizationId != null && !organizationId.isBlank()) ? organizationId : "org-demo";
        AuditEvent event = new AuditEvent(caseId, effectiveOrg, eventType, actor, description, metadata);
        event.setId("AUD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        event.setTimestamp(Instant.now());

        try {
            if (canQueryMongo()) {
                AuditEvent saved = repository.save(event);
                memoryStore.computeIfAbsent(caseId, k -> Collections.synchronizedList(new ArrayList<>())).add(saved);
                return saved;
            }
        } catch (Exception e) {
            onMongoFailure("audit record", e);
        }

        memoryStore.computeIfAbsent(caseId, k -> Collections.synchronizedList(new ArrayList<>())).add(event);
        return event;
    }

    public List<AuditEvent> getCaseAuditTrail(String caseId) {
        try {
            if (canQueryMongo()) {
                List<AuditEvent> list = repository.findByCaseIdOrderByTimestampAsc(caseId);
                if (list != null && !list.isEmpty()) return list;
            }
        } catch (Exception e) {
            onMongoFailure("audit trail", e);
        }
        return memoryStore.getOrDefault(caseId, Collections.emptyList());
    }

    public List<AuditEvent> getOrgAuditTrail(String orgId) {
        String effectiveOrg = (orgId != null && !orgId.isBlank()) ? orgId : "org-demo";
        try {
            if (canQueryMongo()) {
                List<AuditEvent> list = repository.findByOrganizationIdOrderByTimestampDesc(effectiveOrg);
                if (list != null && !list.isEmpty()) return list;
            }
        } catch (Exception e) {
            onMongoFailure("org audit trail", e);
        }
        List<AuditEvent> all = new ArrayList<>();
        memoryStore.values().forEach(list -> list.stream()
                .filter(ev -> effectiveOrg.equals(ev.getOrganizationId()))
                .forEach(all::add));
        all.sort(Comparator.comparing(AuditEvent::getTimestamp, Comparator.nullsLast(Comparator.reverseOrder())));
        return all;
    }
}
