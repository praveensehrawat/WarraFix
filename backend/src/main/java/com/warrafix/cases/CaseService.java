package com.warrafix.cases;

import com.warrafix.audit.AuditService;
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
public class CaseService {
    private static final Logger log = LoggerFactory.getLogger(CaseService.class);

    @Autowired(required = false)
    private CaseRepository repository;

    @Autowired(required = false)
    private MongoFallbackGuard mongoGuard;

    private final AuditService auditService;
    private final Map<String, CaseDocument> memoryStore = new ConcurrentHashMap<>();

    private boolean canQueryMongo() {
        return repository != null && (mongoGuard == null || mongoGuard.isAvailable());
    }

    private void onMongoFailure(String op, Exception e) {
        if (mongoGuard != null) mongoGuard.markOffline();
        log.warn("MongoDB unavailable for {}: {}", op, e.getMessage());
    }

    public CaseService(AuditService auditService) {
        this.auditService = auditService;
        initSeedCases();
    }

    private void initSeedCases() {
        // ---- Case 1: Samsung motor (Rajesh Sharma) ----
        CaseDocument case1 = new CaseDocument();
        case1.setId("CASE-DEMO-001");
        case1.setCaseNumber("WF-2026-8841");
        case1.setOrganizationId("org-demo");
        case1.setCreatedBy("Rajesh Sharma");
        case1.setTechnicianName("Rajesh Sharma");
        case1.setCustomerName("Sunita Menon");
        case1.setCustomerPhone("+91 98450 12345");
        case1.setServiceLocation("Flat 402, Green Glen Layout, Bellandur, Bengaluru");
        case1.setStatus("WAITING_EVIDENCE");
        case1.setIssueSummary("Washer will not agitate or spin; 3C / 3E code flashing and grinding noise from lower motor housing.");
        case1.setOpenedAt(Instant.now().minus(2, ChronoUnit.HOURS));
        case1.setUpdatedAt(Instant.now().minus(2, ChronoUnit.HOURS));

        DeviceIdentity dev1 = new DeviceIdentity();
        dev1.setBrand("Samsung");
        dev1.setCategory("washing_machine");
        dev1.setModelRaw("WA65T4262BW/TL");
        dev1.setModelNormalized("WA65T4262BW");
        dev1.setSerialRaw("07X453ZN800192K");
        dev1.setPurchaseDate(Instant.now().minus(3 * 365, ChronoUnit.DAYS));
        dev1.setMarket("IN");
        dev1.setFailureComponent("motor");
        case1.setDevice(dev1);
        memoryStore.put(case1.getId(), case1);

        // ---- Case 2: LG motor (Mohammed Farooq) ----
        CaseDocument case2 = new CaseDocument();
        case2.setId("CASE-DEMO-002");
        case2.setCaseNumber("WF-2026-8842");
        case2.setOrganizationId("org-demo");
        case2.setCreatedBy("Mohammed Farooq");
        case2.setTechnicianName("Mohammed Farooq");
        case2.setCustomerName("Vikram Singhania");
        case2.setCustomerPhone("+91 98110 56789");
        case2.setServiceLocation("B-12, Sector 62, Noida");
        case2.setStatus("ASSESSED");
        case2.setIssueSummary("Direct drive motor stator burnt out after 11 years; LE error displayed during heavy cycle.");
        case2.setOpenedAt(Instant.now().minus(1, ChronoUnit.DAYS));
        case2.setUpdatedAt(Instant.now().minus(1, ChronoUnit.DAYS));

        DeviceIdentity dev2 = new DeviceIdentity();
        dev2.setBrand("LG");
        dev2.setCategory("washing_machine");
        dev2.setModelRaw("FHM1207ZDL");
        dev2.setModelNormalized("FHM1207ZDL");
        dev2.setSerialRaw("LG-IN-2015-X99");
        dev2.setPurchaseDate(Instant.now().minus(11 * 365, ChronoUnit.DAYS));
        dev2.setMarket("IN");
        dev2.setFailureComponent("motor");
        case2.setDevice(dev2);
        memoryStore.put(case2.getId(), case2);

        // ---- Case 3: Whirlpool drain_pump (Rajesh Sharma) ----
        CaseDocument case3 = new CaseDocument();
        case3.setId("CASE-DEMO-003");
        case3.setCaseNumber("WF-2026-8843");
        case3.setOrganizationId("org-demo");
        case3.setCreatedBy("Rajesh Sharma");
        case3.setTechnicianName("Rajesh Sharma");
        case3.setCustomerName("Ananya Rao");
        case3.setCustomerPhone("+91 99001 77421");
        case3.setServiceLocation("14th Main, HSR Layout Sector 2, Bengaluru");
        case3.setStatus("OPEN");
        case3.setIssueSummary("Water fails to drain at end of rinse; pump humming intermittently with lint blockage suspicion.");
        case3.setOpenedAt(Instant.now().minus(5, ChronoUnit.HOURS));
        case3.setUpdatedAt(Instant.now().minus(5, ChronoUnit.HOURS));

        DeviceIdentity dev3 = new DeviceIdentity();
        dev3.setBrand("Whirlpool");
        dev3.setCategory("washing_machine");
        dev3.setModelRaw("WH-ROYAL-75");
        dev3.setModelNormalized("WH-ROYAL-75");
        dev3.setSerialRaw("WH-2025-PUMP-01");
        dev3.setPurchaseDate(Instant.now().minus(16 * 30, ChronoUnit.DAYS));
        dev3.setMarket("IN");
        dev3.setFailureComponent("drain_pump");
        case3.setDevice(dev3);
        memoryStore.put(case3.getId(), case3);
    }

    public List<CaseDocument> getSeedCases() {
        return new ArrayList<>(memoryStore.values());
    }

    public CaseDocument createCase(CaseDocument doc, String orgId, String userName) {
        if (doc.getId() == null || doc.getId().isBlank()) {
            doc.setId("CASE-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }
        if (doc.getCaseNumber() == null || doc.getCaseNumber().isBlank()) {
            doc.setCaseNumber("WF-2026-" + (1000 + new Random().nextInt(9000)));
        }
        doc.setOrganizationId(orgId != null && !orgId.isBlank() ? orgId : "org-demo");
        doc.setOpenedAt(Instant.now());
        doc.setUpdatedAt(Instant.now());
        if (doc.getStatus() == null || doc.getStatus().isBlank()) {
            doc.setStatus("OPEN");
        }

        if ((doc.getCreatedBy() == null || doc.getCreatedBy().isBlank()) && userName != null && !userName.isBlank()) {
            doc.setCreatedBy(userName);
        }
        if (doc.getTechnicianName() == null || doc.getTechnicianName().isBlank()) {
            doc.setTechnicianName((userName != null && !userName.isBlank()) ? userName : "Field Tech");
        }

        if (doc.getDevice() != null && doc.getDevice().getModelRaw() != null) {
            String raw = doc.getDevice().getModelRaw().trim().toUpperCase();
            String normalized = raw.replaceAll("/.*$", "").replaceAll("[^A-Z0-9\\-]", "");
            doc.getDevice().setModelNormalized(normalized);
        }

        try {
            if (canQueryMongo()) {
                CaseDocument saved = repository.save(doc);
                memoryStore.put(saved.getId(), saved);
                auditService.record(saved.getId(), saved.getOrganizationId(), "CASE_CREATED",
                        doc.getTechnicianName(), "Case created for model " +
                                (doc.getDevice() != null ? doc.getDevice().getModelRaw() : "N/A"), Map.of());
                return saved;
            }
        } catch (Exception e) {
            onMongoFailure("createCase", e);
        }

        memoryStore.put(doc.getId(), doc);
        auditService.record(doc.getId(), doc.getOrganizationId(), "CASE_CREATED",
                doc.getTechnicianName(), "Case created in local offline storage", Map.of());
        return doc;
    }

    public List<CaseDocument> listCases(String orgId) {
        return listCases(orgId, null, null);
    }

    public List<CaseDocument> listCases(String orgId, String role, String technicianName) {
        String effectiveOrg = (orgId != null && !orgId.isBlank()) ? orgId : "org-demo";
        List<CaseDocument> allCases;
        try {
            if (canQueryMongo()) {
                List<CaseDocument> fromDb = repository.findByOrganizationIdOrderByOpenedAtDesc(effectiveOrg);
                if (fromDb != null && !fromDb.isEmpty()) {
                    allCases = fromDb;
                } else {
                    allCases = new ArrayList<>(memoryStore.values());
                }
            } else {
                allCases = new ArrayList<>(memoryStore.values());
            }
        } catch (Exception e) {
            onMongoFailure("listCases", e);
            allCases = new ArrayList<>(memoryStore.values());
        }

        return allCases.stream()
                .filter(c -> effectiveOrg.equals(c.getOrganizationId()))
                .filter(c -> {
                    if ("TECHNICIAN".equalsIgnoreCase(role) && technicianName != null && !technicianName.isBlank()) {
                        return c.getTechnicianName() != null &&
                                c.getTechnicianName().trim().equalsIgnoreCase(technicianName.trim());
                    }
                    return true;
                })
                .sorted(Comparator.comparing(CaseDocument::getOpenedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
    }

    public CaseDocument adminOverrideCase(String caseId, CaseDocument updates, String orgId,
                                          String adminName, String reason) {
        CaseDocument existing = getCase(caseId, orgId)
                .orElseThrow(() -> new IllegalArgumentException("Case not found: " + caseId));

        if (updates.getTechnicianName() != null && !updates.getTechnicianName().isBlank()) {
            existing.setTechnicianName(updates.getTechnicianName());
        }
        if (updates.getStatus() != null && !updates.getStatus().isBlank()) {
            existing.setStatus(updates.getStatus());
        }
        if (updates.getCustomerName() != null) {
            existing.setCustomerName(updates.getCustomerName());
        }
        if (updates.getCustomerPhone() != null) {
            existing.setCustomerPhone(updates.getCustomerPhone());
        }
        if (updates.getServiceLocation() != null) {
            existing.setServiceLocation(updates.getServiceLocation());
        }
        if (updates.getIssueSummary() != null) {
            existing.setIssueSummary(updates.getIssueSummary());
        }
        if (updates.getDevice() != null) {
            existing.setDevice(updates.getDevice());
        }

        existing.setUpdatedAt(Instant.now());
        CaseDocument saved = updateCase(existing);

        String effectiveAdmin = (adminName != null && !adminName.isBlank()) ? adminName : "Admin";
        String effectiveReason = (reason != null && !reason.isBlank()) ? reason : "Admin case override";

        auditService.record(caseId, saved.getOrganizationId(), "ADMIN_OVERRIDE", effectiveAdmin,
                "Case modified by admin: " + effectiveReason + ". Assigned to: " + saved.getTechnicianName() + ", Status: " + saved.getStatus(),
                Map.of("admin", effectiveAdmin, "reason", effectiveReason, "status", saved.getStatus(), "technician", saved.getTechnicianName()));

        return saved;
    }

    public Optional<CaseDocument> getCase(String caseId, String orgId) {
        String effectiveOrg = (orgId != null && !orgId.isBlank()) ? orgId : "org-demo";
        try {
            if (canQueryMongo()) {
                Optional<CaseDocument> fromDb = repository.findByIdAndOrganizationId(caseId, effectiveOrg);
                if (fromDb.isPresent()) return fromDb;
            }
        } catch (Exception e) {
            onMongoFailure("getCase", e);
        }
        CaseDocument mem = memoryStore.get(caseId);
        if (mem != null && effectiveOrg.equals(mem.getOrganizationId())) {
            return Optional.of(mem);
        }
        return Optional.empty();
    }

    public CaseDocument updateCase(CaseDocument doc) {
        doc.setUpdatedAt(Instant.now());
        try {
            if (canQueryMongo()) {
                CaseDocument saved = repository.save(doc);
                memoryStore.put(saved.getId(), saved);
                return saved;
            }
        } catch (Exception e) {
            onMongoFailure("updateCase", e);
        }
        memoryStore.put(doc.getId(), doc);
        return doc;
    }
}
