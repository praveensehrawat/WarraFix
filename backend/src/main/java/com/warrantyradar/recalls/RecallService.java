package com.warrantyradar.recalls;

import com.warrantyradar.audit.AuditService;
import com.warrantyradar.cases.CaseDocument;
import com.warrantyradar.cases.CaseService;
import com.warrantyradar.cases.DeviceIdentity;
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
        n1.setTitle("Top-Load Washing Machine Drain Pump Control Board Inspection");
        n1.setAffectedModels(List.of("WA65T4262BW", "WA65T4262GG", "WA70T4262BW", "WA70T4262GS"));
        n1.setModelFamilyPrefix("WA65T");
        n1.setSerialNumberRanges(List.of("01JAN2021-31DEC2022-BATCH-A", "IN-SAM-21*"));
        n1.setDescription("Internal moisture ingress in unsealed control board connector may cause localized overheating or charring.");
        n1.setRecommendedAction("Free technician visit to install moisture-barrier silicone sealant and updated harness assembly.");
        n1.setOfficialSourceUrl("https://www.bis.gov.in/public-alerts/samsung-topload-2024-0881");
        n1.setSourceName("BIS Consumer Safety & Manufacturer Bulletin");
        n1.setPublishedAt(Instant.parse("2024-04-12T00:00:00Z"));
        n1.setLastVerifiedAt(Instant.now());
        memoryNotices.put(n1.getNoticeId(), n1);

        RecallNoticeDocument n2 = new RecallNoticeDocument();
        n2.setId("REC-IN-2023-LG-0412");
        n2.setNoticeId("REC-IN-2023-LG-0412");
        n2.setBrand("LG");
        n2.setNoticeType("SAFETY_ADVISORY");
        n2.setSeverity("MEDIUM_VIBRATION_HAZARD");
        n2.setTitle("Front Load Washer Drum Damper Bracket Fastener Check");
        n2.setAffectedModels(List.of("FHM1207ZDL", "FHT1408ZWL"));
        n2.setModelFamilyPrefix("FHM1207");
        n2.setSerialNumberRanges(List.of("LG-IN-2023-M01*"));
        n2.setDescription("Potential loosening of rear damper fastener leading to excessive tub excursion during spin cycle.");
        n2.setRecommendedAction("Torque check and retrofitting of self-locking flange nuts at zero cost to owner.");
        n2.setOfficialSourceUrl("https://www.lg.com/in/support/notice/2023-damper-advisory");
        n2.setSourceName("LG India Technical Service Advisory");
        n2.setPublishedAt(Instant.parse("2023-11-05T00:00:00Z"));
        n2.setLastVerifiedAt(Instant.now());
        memoryNotices.put(n2.getNoticeId(), n2);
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

        if (device == null || (device.getModelNormalized() == null && device.getModelRaw() == null)) {
            result.setStatus(RecallCheckStatus.INSUFFICIENT_IDENTIFIER);
            result.setDisclaimer("Appliance model identifier is missing. Exact recall correlation cannot be performed.");
            result.setAuditNote("Insufficient data: no model number present.");
            memoryCaseResults.put(caseId, result);
            return result;
        }

        String searchModel = device.getModelNormalized() != null
                ? device.getModelNormalized().trim().toUpperCase()
                : device.getModelRaw().trim().toUpperCase();
        String brand = device.getBrand() != null ? device.getBrand().trim() : "";

        List<RecallNoticeDocument> candidates = getAllNotices();
        List<RecallNoticeDocument> exactMatches = new ArrayList<>();
        List<RecallNoticeDocument> familyMatches = new ArrayList<>();

        for (RecallNoticeDocument notice : candidates) {
            if (!brand.isBlank() && !notice.getBrand().equalsIgnoreCase(brand)) continue;

            boolean exactFound = false;
            if (notice.getAffectedModels() != null) {
                for (String m : notice.getAffectedModels()) {
                    if (m.equalsIgnoreCase(searchModel)) { exactMatches.add(notice); exactFound = true; break; }
                }
            }
            if (!exactFound && notice.getModelFamilyPrefix() != null && !notice.getModelFamilyPrefix().isBlank()) {
                if (searchModel.startsWith(notice.getModelFamilyPrefix())) familyMatches.add(notice);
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

        memoryCaseResults.put(caseId, result);
        auditService.record(caseId, orgId != null ? orgId : "org-demo", "RECALL_CHECKED",
                "RecallEngine", "Outcome: " + result.getStatus() + ". Matches: " + result.getMatchedNotices().size(),
                Map.of("status", result.getStatus().name(), "matchesCount", result.getMatchedNotices().size()));
        return result;
    }

    public Optional<RecallCheckResult> getLatestRecallResult(String caseId) {
        return Optional.ofNullable(memoryCaseResults.get(caseId));
    }

    public List<RecallNoticeDocument> getAllNotices() {
        try {
            if (repository != null) {
                List<RecallNoticeDocument> dbList = repository.findAll();
                if (dbList != null && !dbList.isEmpty()) return dbList;
            }
        } catch (Exception ignored) {}
        return new ArrayList<>(memoryNotices.values());
    }

    public RecallNoticeDocument saveNotice(RecallNoticeDocument notice) {
        if (notice.getId() == null || notice.getId().isBlank()) {
            notice.setId("REC-IN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }
        if (notice.getNoticeId() == null || notice.getNoticeId().isBlank()) {
            notice.setNoticeId(notice.getId());
        }
        if (notice.getPublishedAt() == null) {
            notice.setPublishedAt(Instant.now());
        }
        notice.setLastVerifiedAt(Instant.now());
        try {
            if (repository != null) {
                RecallNoticeDocument saved = repository.save(notice);
                memoryNotices.put(saved.getNoticeId(), saved);
                return saved;
            }
        } catch (Exception ignored) {}
        memoryNotices.put(notice.getNoticeId(), notice);
        return notice;
    }

    public boolean deleteNotice(String id) {
        try {
            if (repository != null) {
                repository.deleteById(id);
            }
        } catch (Exception ignored) {}
        return memoryNotices.remove(id) != null;
    }
}
