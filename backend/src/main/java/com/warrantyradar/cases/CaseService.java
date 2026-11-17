package com.warrantyradar.cases;

import com.warrantyradar.audit.AuditService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class CaseService {
    private static final Logger log = LoggerFactory.getLogger(CaseService.class);

    private final CaseRepository repository;
    private final AuditService auditService;
    private final Map<String, CaseDocument> memoryStore = new ConcurrentHashMap<>();

    public CaseService(Optional<CaseRepository> repository, AuditService auditService) {
        this.repository = repository.orElse(null);
        this.auditService = auditService;
        initSeedCases();
    }

    private void initSeedCases() {
        // Seed Case 1: Samsung Washing Machine - Motor Issue (Covered by 10-yr parts rule, Active Recall match)
        CaseDocument case1 = new CaseDocument();
        case1.setId("CASE-DEMO-001");
        case1.setCaseNumber("WR-2024-8841");
        case1.setOrganizationId("org-demo");
        case1.setTechnicianName("Rajesh Sharma");
        case1.setCustomerName("Sunita Menon");
        case1.setCustomerPhone("+91 98450 12345");
        case1.setServiceLocation("Flat 402, Green Glen Layout, Bellandur, Bengaluru");
        case1.setStatus("OPEN");
        case1.setIssueSummary("Washer will not agitate or spin; grinding noise from lower motor housing.");
        case1.setOpenedAt(Instant.now().minus(2, ChronoUnit.HOURS));
        
        DeviceIdentity dev1 = new DeviceIdentity(
            "Samsung",
            "washing_machine",
            "WA65T4262BW/TL",
            "WA65T4262BW",
            "07X453ZN800192K",
            Instant.now().minus(3 * 365, ChronoUnit.DAYS), // 3 years old
            "IN",
            "motor"
        );
        case1.setDevice(dev1);
        memoryStore.put(case1.getId(), case1);

        // Seed Case 2: LG Washing Machine - 11 Years Old (Expired coverage)
        CaseDocument case2 = new CaseDocument();
        case2.setId("CASE-DEMO-002");
        case2.setCaseNumber("WR-2024-8842");
        case2.setOrganizationId("org-demo");
        case2.setTechnicianName("Mohammed Farooq");
        case2.setCustomerName("Vikram Singhania");
        case2.setCustomerPhone("+91 98110 56789");
        case2.setServiceLocation("B-12, Sector 62, Noida");
        case2.setStatus("OPEN");
        case2.setIssueSummary("Direct drive motor stator burnt out.");
        case2.setOpenedAt(Instant.now().minus(1, ChronoUnit.DAYS));

        DeviceIdentity dev2 = new DeviceIdentity(
            "LG",
            "washing_machine",
            "FHM1207ZDL",
            "FHM1207ZDL",
            "LG-IN-2013-X99",
            Instant.now().minus(11 * 365, ChronoUnit.DAYS), // 11 years old
            "IN",
            "motor"
        );
        case2.setDevice(dev2);
        memoryStore.put(case2.getId(), case2);
    }

    public CaseDocument createCase(CaseDocument doc, String orgId) {
        if (doc.getId() == null || doc.getId().isBlank()) {
            doc.setId("CASE-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }
        if (doc.getCaseNumber() == null || doc.getCaseNumber().isBlank()) {
            doc.setCaseNumber("WR-" + (2024) + "-" + (1000 + new Random().nextInt(9000)));
        }
        doc.setOrganizationId(orgId != null ? orgId : "org-demo");
        doc.setOpenedAt(Instant.now());
        doc.setUpdatedAt(Instant.now());
        if (doc.getStatus() == null) {
            doc.setStatus("OPEN");
        }

        // Normalize model string
        if (doc.getDevice() != null && doc.getDevice().getModelRaw() != null) {
            String raw = doc.getDevice().getModelRaw().trim().toUpperCase();
            // remove region suffixes like /TL or /XTL for lookup
            String normalized = raw.replaceAll("/.*$", "").replaceAll("[^A-Z0-9-]", "");
            doc.getDevice().setModelNormalized(normalized);
        }

        try {
            if (repository != null) {
                CaseDocument saved = repository.save(doc);
                memoryStore.put(saved.getId(), saved);
                auditService.record(saved.getId(), saved.getOrganizationId(), "CASE_CREATED", 
                        doc.getTechnicianName(), "Case created for model " + (doc.getDevice() != null ? doc.getDevice().getModelRaw() : "N/A"), Map.of());
                return saved;
            }
        } catch (Exception e) {
            log.warn("MongoDB unavailable. Falling back to memory storage for case: {}", e.getMessage());
        }

        memoryStore.put(doc.getId(), doc);
        auditService.record(doc.getId(), doc.getOrganizationId(), "CASE_CREATED", 
                doc.getTechnicianName(), "Case created in local offline storage", Map.of());
        return doc;
    }

    public List<CaseDocument> listCases(String orgId) {
        String effectiveOrg = orgId != null ? orgId : "org-demo";
        try {
            if (repository != null) {
                List<CaseDocument> fromDb = repository.findByOrganizationIdOrderByOpenedAtDesc(effectiveOrg);
                if (fromDb != null && !fromDb.isEmpty()) return fromDb;
            }
        } catch (Exception e) {
            log.warn("MongoDB unavailable for listCases: {}", e.getMessage());
        }

        return memoryStore.values().stream()
                .filter(c -> effectiveOrg.equals(c.getOrganizationId()))
                .sorted(Comparator.comparing(CaseDocument::getOpenedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
    }

    public Optional<CaseDocument> getCase(String caseId, String orgId) {
        try {
            if (repository != null) {
                Optional<CaseDocument> fromDb = repository.findById(caseId);
                if (fromDb.isPresent()) return fromDb;
            }
        } catch (Exception e) {
            log.warn("MongoDB unavailable for getCase: {}", e.getMessage());
        }
        return Optional.ofNullable(memoryStore.get(caseId));
    }

    public CaseDocument updateCase(CaseDocument doc) {
        doc.setUpdatedAt(Instant.now());
        try {
            if (repository != null) {
                CaseDocument saved = repository.save(doc);
                memoryStore.put(saved.getId(), saved);
                return saved;
            }
        } catch (Exception e) {
            log.warn("MongoDB unavailable for updateCase: {}", e.getMessage());
        }
        memoryStore.put(doc.getId(), doc);
        return doc;
    }
}
