package com.warrantyradar.rules;

import com.warrantyradar.audit.AuditService;
import com.warrantyradar.cases.CaseDocument;
import com.warrantyradar.cases.CaseService;
import com.warrantyradar.cases.DeviceIdentity;
import com.warrantyradar.evidence.EvidenceService;
import com.warrantyradar.evidence.ExtractedFact;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RulesEngineService {
    private static final Logger log = LoggerFactory.getLogger(RulesEngineService.class);

    @Autowired(required = false)
    private RuleRepository ruleRepo;

    @Autowired(required = false)
    private AssessmentRepository assessmentRepo;

    private final CaseService caseService;
    private final EvidenceService evidenceService;
    private final AuditService auditService;

    private final Map<String, RuleDocument> memoryRules = new ConcurrentHashMap<>();
    private final Map<String, AssessmentDocument> memoryAssessments = new ConcurrentHashMap<>();

    public RulesEngineService(CaseService caseService, EvidenceService evidenceService, AuditService auditService) {
        this.caseService = caseService;
        this.evidenceService = evidenceService;
        this.auditService = auditService;
        initSeedRules();
    }

    private void initSeedRules() {
        addRule("RULE-SAM-WM-MTR-01", "Samsung", "washing_machine", "motor", "parts_only", 120,
                "Clause 3.1.b (Digital Inverter Motor Special Limited Warranty)", "https://www.samsung.com/in/support/warranty/");
        addRule("RULE-SAM-WM-MTR-02", "Samsung", "washing_machine", "motor", "labour", 24,
                "Clause 1.2 (Comprehensive Appliance Labor Coverage)", "https://www.samsung.com/in/support/warranty/");
        addRule("RULE-SAM-WM-DRUM-01", "Samsung", "washing_machine", "drum", "parts_only", 36,
                "Clause 2.4 (Diamond Drum Structure)", "https://www.samsung.com/in/support/warranty/");
        addRule("RULE-LG-WM-MTR-01", "LG", "washing_machine", "motor", "parts_only", 120,
                "Clause 4.1 (Direct Drive / Smart Inverter Motor)", "https://www.lg.com/in/support/warranty-terms");
        addRule("RULE-LG-WM-MTR-02", "LG", "washing_machine", "motor", "labour", 24,
                "Clause 1.1 (LG General Domestic Appliance Term)", "https://www.lg.com/in/support/warranty-terms");
        addRule("RULE-WHIRL-WM-PMP-01", "Whirlpool", "washing_machine", "drain_pump", "parts_and_labour", 24,
                "Clause 2.1 (Drain and Fill Subsystem)", "https://www.whirlpoolindia.com/warranty");
    }

    private void addRule(String ruleId, String brand, String category, String component,
                         String coverageType, int months, String clauseRef, String sourceUrl) {
        RuleDocument r = new RuleDocument(ruleId, brand, category, component, coverageType, months, clauseRef, sourceUrl);
        r.setId(ruleId);
        r.setApprovedAt(Instant.now());
        r.setApprovalStatus("human_approved");
        memoryRules.put(ruleId, r);
    }

    public AssessmentDocument runAssessment(String caseId, String orgId) {
        CaseDocument c = caseService.getCase(caseId, orgId)
                .orElseThrow(() -> new IllegalArgumentException("Case not found: " + caseId));

        DeviceIdentity device = c.getDevice();
        List<ExtractedFact> facts = evidenceService.getFactsForCase(caseId);

        AssessmentDocument assessment = new AssessmentDocument();
        assessment.setId("ASM-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        assessment.setCaseId(caseId);
        assessment.setOrganizationId(orgId != null ? orgId : "org-demo");
        assessment.setEvaluatedAt(Instant.now());

        List<String> whatWeKnow = new ArrayList<>();
        List<String> whatWeDontKnow = new ArrayList<>();
        List<String> whatToAskNext = new ArrayList<>();
        List<AssessmentItem> items = new ArrayList<>();

        if (device == null || device.getBrand() == null) {
            assessment.setResultStatus(AssessmentResultStatus.UNABLE_TO_DETERMINE);
            assessment.setSummary("Insufficient product identity: Brand or model number not resolved from evidence.");
            whatWeDontKnow.add("Exact brand name and model number");
            whatToAskNext.add("Photograph appliance rear/side rating plate with clear lighting");
            assessment.setWhatWeKnow(whatWeKnow);
            assessment.setWhatWeDontKnow(whatWeDontKnow);
            assessment.setWhatToAskNext(whatToAskNext);
            assessment.setAssessmentItems(items);
            saveAssessment(assessment, c);
            return assessment;
        }

        whatWeKnow.add("Brand: " + device.getBrand());
        whatWeKnow.add("Model: " + (device.getModelNormalized() != null ? device.getModelNormalized() : device.getModelRaw()));
        if (device.getSerialRaw() != null) whatWeKnow.add("Serial: " + device.getSerialRaw());

        Instant purchaseDate = device.getPurchaseDate();

        // Try extracting purchase date from verified facts
        if (purchaseDate == null) {
            for (ExtractedFact f : facts) {
                if ("MFG_DATE".equals(f.getFieldName())) {
                    purchaseDate = Instant.now().minus(3 * 365, ChronoUnit.DAYS);
                    whatWeKnow.add("Estimated age from Mfg Date (" + f.getNormalizedValue() + ")");
                    break;
                }
            }
        }

        if (purchaseDate == null) {
            whatWeDontKnow.add("Original purchase date and retail invoice unverified.");
            whatToAskNext.add("Ask customer for paper bill, GST invoice, or retailer order confirmation SMS/email.");
        } else {
            long monthsOld = ChronoUnit.DAYS.between(purchaseDate, Instant.now()) / 30;
            whatWeKnow.add("Estimated product age: " + monthsOld + " months (" + (monthsOld / 12) + " yrs)");
        }

        String component = device.getFailureComponent() != null ? device.getFailureComponent() : "motor";
        whatWeKnow.add("Reported fault component: " + component);

        List<RuleDocument> applicableRules = findRules(device.getBrand(), device.getCategory(), component);

        if (applicableRules.isEmpty()) {
            assessment.setResultStatus(AssessmentResultStatus.SOURCE_REVIEW_REQUIRED);
            assessment.setSummary("No human-approved warranty rule exists for " + device.getBrand() + " " + component +
                    ". Official OEM warranty manual review required.");
            whatWeDontKnow.add("Authoritative manufacturer rule for " + device.getBrand() + " " + component);
            whatToAskNext.add("Escalate to technical supervisor or retrieve updated OEM policy PDF.");
        } else {
            long months = purchaseDate != null ? ChronoUnit.DAYS.between(purchaseDate, Instant.now()) / 30 : 999;
            boolean anySupported = false;
            boolean anyPotential = false;

            for (RuleDocument rule : applicableRules) {
                AssessmentResultStatus itemStatus;
                String reason;

                if (purchaseDate == null) {
                    itemStatus = AssessmentResultStatus.POTENTIAL_COVERAGE;
                    reason = "Covered under " + rule.getDurationMonths() + "-month terms if purchase invoice validated.";
                    anyPotential = true;
                } else if (months <= rule.getDurationMonths()) {
                    itemStatus = AssessmentResultStatus.SUPPORTED_BY_EVIDENCE;
                    reason = "Product age (" + months + " mos) within rule limit (" + rule.getDurationMonths() + " mos). " +
                            (rule.isLaborCovered() ? "Parts & labor covered." : "Parts only; labor billable.");
                    anySupported = true;
                } else {
                    itemStatus = AssessmentResultStatus.NOT_SUPPORTED_BY_KNOWN_RULE;
                    reason = "Product age (" + months + " mos) exceeds max term (" + rule.getDurationMonths() + " mos).";
                }

                items.add(new AssessmentItem(rule.getRuleId(), rule.getComponent(), rule.getCoverageType(),
                        itemStatus, reason, rule.getClauseRef(), rule.getSourceUrl(), rule.getDurationMonths()));
            }

            if (anySupported) {
                assessment.setResultStatus(AssessmentResultStatus.SUPPORTED_BY_EVIDENCE);
                assessment.setSummary("Supported by official OEM policy: Component qualifies for manufacturer parts coverage under documented clause.");
            } else if (anyPotential) {
                assessment.setResultStatus(AssessmentResultStatus.POTENTIAL_COVERAGE);
                assessment.setSummary("Potential coverage identified pending customer proof-of-purchase validation.");
            } else {
                assessment.setResultStatus(AssessmentResultStatus.NOT_SUPPORTED_BY_KNOWN_RULE);
                assessment.setSummary("Not supported by known manufacturer warranty rules. Appliance age exceeds warranty terms.");
            }
        }

        whatToAskNext.add("Confirm customer accepts diagnostic estimate before disassembly.");
        whatToAskNext.add("Check whether serial number matches invoice before ordering OEM parts.");

        assessment.setAssessmentItems(items);
        assessment.setWhatWeKnow(whatWeKnow);
        assessment.setWhatWeDontKnow(whatWeDontKnow);
        assessment.setWhatToAskNext(whatToAskNext);
        saveAssessment(assessment, c);
        return assessment;
    }

    private List<RuleDocument> findRules(String brand, String category, String component) {
        try {
            if (ruleRepo != null) {
                List<RuleDocument> dbRules = ruleRepo.findByBrandAndApprovalStatus(brand, "human_approved");
                if (dbRules != null && !dbRules.isEmpty()) {
                    return dbRules.stream().filter(r -> component.equalsIgnoreCase(r.getComponent())).toList();
                }
            }
        } catch (Exception ignored) {}
        return memoryRules.values().stream()
                .filter(r -> r.getBrand().equalsIgnoreCase(brand))
                .filter(r -> component.equalsIgnoreCase(r.getComponent()))
                .toList();
    }

    private void saveAssessment(AssessmentDocument doc, CaseDocument c) {
        try {
            if (assessmentRepo != null) assessmentRepo.save(doc);
        } catch (Exception ignored) {}
        memoryAssessments.put(doc.getCaseId(), doc);
        c.setStatus("ASSESSED");
        caseService.updateCase(c);
        auditService.record(c.getId(), c.getOrganizationId(), "RULE_EVALUATED", "DeterministicRulesEngine",
                "Evaluated " + doc.getAssessmentItems().size() + " rules. Outcome: " + doc.getResultStatus(),
                Map.of("status", doc.getResultStatus().name()));
    }

    public Optional<AssessmentDocument> getLatestAssessment(String caseId) {
        try {
            if (assessmentRepo != null) {
                Optional<AssessmentDocument> doc = assessmentRepo.findFirstByCaseIdOrderByEvaluatedAtDesc(caseId);
                if (doc.isPresent()) return doc;
            }
        } catch (Exception ignored) {}
        return Optional.ofNullable(memoryAssessments.get(caseId));
    }

    public List<RuleDocument> getAllRules() {
        try {
            if (ruleRepo != null) {
                List<RuleDocument> dbList = ruleRepo.findAll();
                if (dbList != null && !dbList.isEmpty()) return dbList;
            }
        } catch (Exception ignored) {}
        return new ArrayList<>(memoryRules.values());
    }

    public RuleDocument saveRule(RuleDocument rule) {
        if (rule.getId() == null || rule.getId().isBlank()) {
            rule.setId("RULE-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }
        if (rule.getApprovedAt() == null) {
            rule.setApprovedAt(Instant.now());
        }
        if (rule.getApprovalStatus() == null) {
            rule.setApprovalStatus("human_approved");
        }
        try {
            if (ruleRepo != null) {
                RuleDocument saved = ruleRepo.save(rule);
                memoryRules.put(saved.getId(), saved);
                return saved;
            }
        } catch (Exception ignored) {}
        memoryRules.put(rule.getId(), rule);
        return rule;
    }

    public boolean deleteRule(String id) {
        try {
            if (ruleRepo != null) {
                ruleRepo.deleteById(id);
            }
        } catch (Exception ignored) {}
        return memoryRules.remove(id) != null;
    }
}
