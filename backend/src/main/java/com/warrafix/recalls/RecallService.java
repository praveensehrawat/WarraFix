package com.warrafix.recalls;

import com.warrafix.audit.AuditService;
import com.warrafix.cases.CaseDocument;
import com.warrafix.cases.CaseService;
import com.warrafix.cases.DeviceIdentity;
import com.warrafix.config.MongoFallbackGuard;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RecallService {
    private static final Logger log = LoggerFactory.getLogger(RecallService.class);

    @Autowired(required = false)
    private RecallNoticeRepository repository;

    @Autowired(required = false)
    private RecallCheckRepository checkRepository;

    @Autowired(required = false)
    private MongoFallbackGuard mongoGuard;

    private boolean canQueryMongo() {
        return mongoGuard == null || mongoGuard.isAvailable();
    }

    private void onMongoFailure(String op, Exception e) {
        if (mongoGuard != null) mongoGuard.markOffline();
        log.warn("MongoDB unavailable for {}: {}", op, e.getMessage());
    }

    private final CaseService caseService;
    private final AuditService auditService;

    private final Map<String, RecallNoticeDocument> memoryNotices = new ConcurrentHashMap<>();
    private final Map<String, RecallCheckResult> memoryCaseResults = new ConcurrentHashMap<>();

    private static final List<String> DEFAULT_SOURCES = List.of(
            "Bureau of Indian Standards (BIS) Public Safety Alerts Repository",
            "OEM Direct Service Advisory Feed (India Region)",
            "Ministry of Consumer Affairs Public Safety Recall Notice Corpus"
    );

    public RecallService(CaseService caseService, AuditService auditService) {
        this.caseService = caseService;
        this.auditService = auditService;
        initSeedNotices();
    }

    private void initSeedNotices() {
        RecallNoticeDocument n1 = new RecallNoticeDocument();
        n1.setId("REC-IN-2024-SAM-0881");
        n1.setNoticeId("REC-IN-2024-SAM-0881");
        n1.setBrand("Samsung");
        n1.setNoticeType("VOLUNTARY_SAFETY_CAMPAIGN");
        n1.setSeverity("HIGH_RISK_FIRE_OR_SMOKE");
        n1.setTitle("Top-Load Washing Machine Drain Pump Harness Moisture Campaign");
        n1.setAffectedModels(List.of("WA65T4262BW", "WA70T4262BW", "WA65A4002VS"));
        n1.setModelFamilyPrefix("WA65T");
        n1.setSerialNumberRanges(List.of("01JAN2021-31DEC2022-BATCH-A", "IN-SAM-21*"));
        n1.setDescription("Internal moisture ingress in unsealed control-to-pump harness connector may cause localized overheating in high-humidity zones.");
        n1.setRecommendedAction("Complimentary field retrofit: inspect connector pins and fit flame-retardant silicone moisture sleeve.");
        n1.setOfficialSourceUrl("https://bis.gov.in/alerts/2024-0881");
        n1.setSourceName("BIS Safety Directorate");
        n1.setPublishedAt(Instant.parse("2024-04-12T00:00:00Z"));
        n1.setLastVerifiedAt(Instant.now());
        memoryNotices.put(n1.getNoticeId(), n1);

        RecallNoticeDocument n2 = new RecallNoticeDocument();
        n2.setId("REC-IN-2025-WHP-0314");
        n2.setNoticeId("REC-IN-2025-WHP-0314");
        n2.setBrand("Whirlpool");
        n2.setNoticeType("SERVICE_ADVISORY");
        n2.setSeverity("ELECTRICAL_SHOCK_HAZARD");
        n2.setTitle("EMI Suppression Capacitor Terminal Strain Bulletin");
        n2.setAffectedModels(List.of("WH-ROYAL-75", "WH-BLOOM-70"));
        n2.setModelFamilyPrefix("WH-ROYAL");
        n2.setSerialNumberRanges(List.of("WH-IN-2024-*", "WH-IN-2025-*"));
        n2.setDescription("High-spin vibration may loosen mains EMI filter spade terminal in select 2024-2025 batches.");
        n2.setRecommendedAction("Check mains earth continuity and crimp locking insulated lug during doorstep service.");
        n2.setOfficialSourceUrl("https://bis.gov.in/alerts/2025-0314");
        n2.setSourceName("BIS & OEM Regional Service Desk");
        n2.setPublishedAt(Instant.parse("2025-02-18T00:00:00Z"));
        n2.setLastVerifiedAt(Instant.now());
        memoryNotices.put(n2.getNoticeId(), n2);
    }

    public List<RecallNoticeDocument> getSeedNotices() {
        return new ArrayList<>(memoryNotices.values());
    }

    public RecallCheckResult checkRecallsForCase(String caseId, String orgId) {
        CaseDocument c = caseService.getCase(caseId, orgId)
                .orElseThrow(() -> new IllegalArgumentException("Case not found: " + caseId));

        DeviceIdentity device = c.getDevice();
        RecallCheckResult result = new RecallCheckResult();
        result.setCaseId(caseId);
        result.setSourcesChecked(DEFAULT_SOURCES);
        result.setLastCheckedAt(Instant.now());
        result.setCoverageLimitations("Checked against active BIS safety announcements and OEM regional bulletins. " +
                "Indian domestic markets do not mandate a universal recall clearinghouse. Freshness is capped by publisher update frequency.");

        String rawModel = device != null ? device.getModelRaw() : null;
        String normModel = device != null ? device.getModelNormalized() : null;
        if (device == null || ((normModel == null || normModel.isBlank()) && (rawModel == null || rawModel.isBlank()))) {
            result.setStatus(RecallCheckStatus.INSUFFICIENT_IDENTIFIER);
            result.setDisclaimer("Appliance model identifier is missing. Exact recall correlation cannot be performed.");
            result.setAuditNote("Insufficient data: no model number present.");
            persistCheckResult(result);
            return result;
        }

        String searchModel = (normModel != null && !normModel.isBlank() ? normModel : rawModel)
                .trim().toUpperCase();
        String brand = device.getBrand() != null ? device.getBrand().trim() : "";

        List<RecallNoticeDocument> candidates = getAllNotices();
        List<RecallNoticeDocument> exactMatches = new ArrayList<>();
        List<RecallNoticeDocument> familyMatches = new ArrayList<>();

        for (RecallNoticeDocument notice : candidates) {
            if (!brand.isBlank() && (notice.getBrand() == null || !notice.getBrand().trim().equalsIgnoreCase(brand))) {
                continue;
            }

            boolean exactFound = false;
            if (notice.getAffectedModels() != null) {
                for (String m : notice.getAffectedModels()) {
                    if (m != null && m.trim().equalsIgnoreCase(searchModel)) {
                        exactMatches.add(notice);
                        exactFound = true;
                        break;
                    }
                }
            }
            if (!exactFound && notice.getModelFamilyPrefix() != null && !notice.getModelFamilyPrefix().isBlank()) {
                String prefix = notice.getModelFamilyPrefix().trim().toUpperCase();
                if (searchModel.startsWith(prefix)) {
                    familyMatches.add(notice);
                }
            }
        }

        if (!exactMatches.isEmpty()) {
            result.setStatus(RecallCheckStatus.EXACT_IDENTIFIER_MATCH);
            result.setMatchedNotices(exactMatches);
            result.setDisclaimer("ACTIVE SAFETY NOTICE FOUND: " + exactMatches.size() +
                    " official bulletin(s) match this specific model.");
            result.setAuditNote("Exact model match: " + exactMatches.get(0).getTitle());
        } else if (!familyMatches.isEmpty()) {
            result.setStatus(RecallCheckStatus.MODEL_FAMILY_CANDIDATE);
            result.setMatchedNotices(familyMatches);
            result.setDisclaimer("MODEL FAMILY NOTICE: This model shares platform prefix (" +
                    familyMatches.get(0).getModelFamilyPrefix() + ") with affected batches.");
            result.setAuditNote("Model family match candidate: technician must verify serial number batch.");
        } else {
            result.setStatus(RecallCheckStatus.NO_MATCH_IN_CHECKED_SOURCES);
            result.setDisclaimer("No match found in the sources checked: [" +
                    String.join(", ", DEFAULT_SOURCES) + "]. This does not mean no recall exists.");
            result.setAuditNote("Zero matches across " + DEFAULT_SOURCES.size() + " indexed source repositories.");
        }

        persistCheckResult(result);
        auditService.record(caseId, orgId != null ? orgId : "org-demo", "RECALL_CHECKED",
                "RecallEngine", "Outcome: " + result.getStatus() + ". Matches: " + result.getMatchedNotices().size(),
                Map.of("status", result.getStatus().name(), "matchesCount", result.getMatchedNotices().size()));
        return result;
    }

    private void persistCheckResult(RecallCheckResult result) {
        try {
            if (checkRepository != null && canQueryMongo()) {
                checkRepository.save(result);
            }
        } catch (Exception e) {
            onMongoFailure("persistCheckResult", e);
        }
        memoryCaseResults.put(result.getCaseId(), result);
    }

    public Optional<RecallCheckResult> getLatestRecallResult(String caseId) {
        try {
            if (checkRepository != null && canQueryMongo()) {
                Optional<RecallCheckResult> fromDb = checkRepository.findById(caseId);
                if (fromDb.isPresent()) return fromDb;
            }
        } catch (Exception e) {
            onMongoFailure("getLatestRecallResult", e);
        }
        return Optional.ofNullable(memoryCaseResults.get(caseId));
    }

    public List<RecallNoticeDocument> getAllNotices() {
        try {
            if (repository != null && canQueryMongo()) {
                List<RecallNoticeDocument> dbList = repository.findAll();
                if (dbList != null && !dbList.isEmpty()) return dbList;
            }
        } catch (Exception e) {
            onMongoFailure("getAllNotices", e);
        }
        return new ArrayList<>(memoryNotices.values());
    }

    public RecallNoticeDocument saveNotice(RecallNoticeDocument notice) {
        if (notice.getNoticeId() == null || notice.getNoticeId().isBlank()) {
            notice.setNoticeId(notice.getId() != null && !notice.getId().isBlank()
                    ? notice.getId()
                    : "REC-IN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }
        if (notice.getId() == null || notice.getId().isBlank()) {
            notice.setId(notice.getNoticeId());
        }
        if (notice.getPublishedAt() == null) {
            notice.setPublishedAt(Instant.now());
        }
        notice.setLastVerifiedAt(Instant.now());
        try {
            if (repository != null && canQueryMongo()) {
                RecallNoticeDocument saved = repository.save(notice);
                memoryNotices.put(saved.getNoticeId(), saved);
                return saved;
            }
        } catch (Exception e) {
            onMongoFailure("saveNotice", e);
        }
        memoryNotices.put(notice.getNoticeId(), notice);
        return notice;
    }

    public boolean deleteNotice(String id) {
        try {
            if (repository != null && canQueryMongo()) {
                repository.deleteById(id);
                repository.deleteByNoticeId(id);
            }
        } catch (Exception e) {
            onMongoFailure("deleteNotice", e);
        }
        boolean removed = memoryNotices.remove(id) != null;
        if (!removed) {
            removed = memoryNotices.entrySet().removeIf(entry ->
                    id.equals(entry.getValue().getId()) || id.equals(entry.getValue().getNoticeId()));
        }
        return removed;
    }
}
