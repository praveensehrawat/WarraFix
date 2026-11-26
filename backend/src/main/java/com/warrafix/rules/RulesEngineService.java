package com.warrafix.rules;

import com.warrafix.audit.AuditService;
import com.warrafix.cases.CaseDocument;
import com.warrafix.cases.CaseService;
import com.warrafix.cases.DeviceIdentity;
import com.warrafix.config.MongoFallbackGuard;
import com.warrafix.evidence.EvidenceDocument;
import com.warrafix.evidence.EvidenceService;
import com.warrafix.evidence.ExtractedFact;
import org.jeasy.rules.api.Facts;
import org.jeasy.rules.api.Rule;
import org.jeasy.rules.api.Rules;
import org.jeasy.rules.api.RulesEngine;
import org.jeasy.rules.core.DefaultRulesEngine;
import org.jeasy.rules.core.RuleBuilder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RulesEngineService {
    private static final Logger log = LoggerFactory.getLogger(RulesEngineService.class);
    private static final String HUMAN_APPROVED = "human_approved";

    @Autowired(required = false)
    private RuleRepository ruleRepo;

    @Autowired(required = false)
    private AssessmentRepository assessmentRepo;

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
    private final EvidenceService evidenceService;
    private final AuditService auditService;
    private final RulesEngine easyRulesEngine = new DefaultRulesEngine();

    private final Map<String, RuleDocument> memoryRules = new ConcurrentHashMap<>();
    private final Map<String, AssessmentDocument> memoryAssessments = new ConcurrentHashMap<>();

    public RulesEngineService(CaseService caseService, EvidenceService evidenceService, AuditService auditService) {
        this.caseService = caseService;
        this.evidenceService = evidenceService;
        this.auditService = auditService;
        initSeedRules();
    }

    private void initSeedRules() {
        addRule("RULE-SAM-WM-MTR-01", "Samsung", "washing_machine", "motor", "parts_only", 120, false,
                "Clause 3.1.b (Digital Inverter Motor 10-Yr Limited Parts Warranty)",
                "https://www.samsung.com/in/support/warranty/");
        addRule("RULE-SAM-WM-PMP-02", "Samsung", "washing_machine", "drain_pump", "parts_and_labour", 24, true,
                "Clause 1.2 (24-Month Comprehensive Standard Appliance Coverage)",
                "https://www.samsung.com/in/support/warranty/");
        addRule("RULE-LG-WM-MTR-01", "LG", "washing_machine", "motor", "parts_only", 120, false,
                "Clause DD-01 (10-Year Direct Drive Stator & Rotor Parts Warranty)",
                "https://www.lg.com/in/support/warranty-terms");
        addRule("RULE-WHP-WM-PMP-01", "Whirlpool", "washing_machine", "drain_pump", "parts_and_labour", 24, true,
                "Clause 2.1 (Whirlpool 2-Year Comprehensive Functional Parts Term)",
                "https://www.whirlpoolindia.com/warranty");
        addRule("RULE-IFB-WM-PCB-01", "IFB", "washing_machine", "pcb", "parts_and_labour", 48, true,
                "Clause SC-04 (IFB 4-Year Super Comprehensive Warranty Term)",
                "https://www.ifbappliances.com/warranty-policy");
    }

    private void addRule(String ruleId, String brand, String category, String component,
                         String coverageType, int months, boolean laborCovered,
                         String clauseRef, String sourceUrl) {
        RuleDocument r = new RuleDocument(ruleId, brand, category, component, coverageType, months, clauseRef, sourceUrl);
        r.setId(ruleId);
        r.setLaborCovered(laborCovered);
        r.setApprovedBy("Lead Technician Verification Board");
        r.setApprovedAt(Instant.now());
        r.setApprovalStatus(HUMAN_APPROVED);
        memoryRules.put(ruleId, r);
    }

    public List<RuleDocument> getSeedRules() {
        return new ArrayList<>(memoryRules.values());
    }

    public AssessmentDocument runAssessment(String caseId, String orgId) {
        CaseDocument c = caseService.getCase(caseId, orgId)
                .orElseThrow(() -> new IllegalArgumentException("Case not found: " + caseId));

        DeviceIdentity device = c.getDevice();
        List<ExtractedFact> facts = evidenceService.getFactsForCase(caseId);
        List<EvidenceDocument> evidenceList = evidenceService.getEvidenceForCase(caseId);

        AssessmentDocument assessment = new AssessmentDocument();
        assessment.setId("ASM-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        assessment.setCaseId(caseId);
        assessment.setOrganizationId(orgId != null ? orgId : "org-demo");
        assessment.setEvaluatedAt(Instant.now());

        List<String> whatWeKnow = new ArrayList<>();
        List<String> whatWeDontKnow = new ArrayList<>();
        List<String> whatToAskNext = new ArrayList<>();
        List<AssessmentItem> items = new ArrayList<>();

        if (device == null || device.getBrand() == null || device.getBrand().isBlank()) {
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
        String displayModel = device.getModelNormalized() != null && !device.getModelNormalized().isBlank()
                ? device.getModelNormalized()
                : (device.getModelRaw() != null ? device.getModelRaw() : "Pending");
        whatWeKnow.add("Model: " + displayModel);
        if (device.getSerialRaw() != null && !device.getSerialRaw().isBlank()) {
            whatWeKnow.add("Serial: " + device.getSerialRaw());
        }

        boolean hasInvoiceEvidence = evidenceList.stream()
                .anyMatch(e -> "INVOICE".equalsIgnoreCase(e.getEvidenceType()));
        boolean hasVerifiedModel = facts.stream()
                .anyMatch(f -> "MODEL_NUMBER".equals(f.getFieldName()) && f.isHumanVerified());

        Instant purchaseDate = resolvePurchaseDate(device, facts, whatWeKnow);
        long monthsOld = -1;

        if (purchaseDate == null) {
            whatWeDontKnow.add("Original purchase date and GST retail invoice unverified.");
            whatToAskNext.add("Ask customer for paper bill, GST invoice, or retailer order confirmation SMS/email.");
        } else {
            monthsOld = Math.max(0, ChronoUnit.DAYS.between(purchaseDate, Instant.now()) / 30);
            whatWeKnow.add("Estimated product age: " + monthsOld + " months (~" + (monthsOld / 12) + " yrs)");
            if (!hasInvoiceEvidence) {
                whatWeDontKnow.add("Original GST retail invoice / dealer seal not yet uploaded to evidence chain.");
            }
        }

        if (!facts.isEmpty() && !hasVerifiedModel) {
            whatWeDontKnow.add("OCR-extracted rating plate model awaiting field technician sign-off.");
        }

        String component = (device.getFailureComponent() != null && !device.getFailureComponent().isBlank())
                ? device.getFailureComponent()
                : "motor";
        whatWeKnow.add("Reported fault component: " + component);

        List<RuleDocument> applicableRules = findRules(device.getBrand(), device.getCategory(), component);

        if (applicableRules.isEmpty()) {
            assessment.setResultStatus(AssessmentResultStatus.SOURCE_REVIEW_REQUIRED);
            assessment.setSummary("No human-approved warranty rule exists for " + device.getBrand() + " " + component +
                    ". Official OEM warranty manual review required.");
            whatWeDontKnow.add("Authoritative manufacturer rule for " + device.getBrand() + " " + component);
            whatToAskNext.add("Escalate to technical supervisor or retrieve updated OEM policy PDF.");
        } else {
            // Execute deterministic Easy Rules 4.1.0 evaluation
            Rules rules = new Rules();
            Facts evalFacts = new Facts();
            evalFacts.put("purchaseDatePresent", purchaseDate != null);
            evalFacts.put("monthsOld", monthsOld);
            evalFacts.put("items", items);

            int priority = 1;
            for (RuleDocument ruleDoc : applicableRules) {
                rules.register(buildEasyRule(ruleDoc, priority++));
            }
            easyRulesEngine.fire(rules, evalFacts);

            boolean anySupported = items.stream()
                    .anyMatch(i -> i.getStatus() == AssessmentResultStatus.SUPPORTED_BY_EVIDENCE);
            boolean anyPotential = items.stream()
                    .anyMatch(i -> i.getStatus() == AssessmentResultStatus.POTENTIAL_COVERAGE);

            if (anySupported) {
                assessment.setResultStatus(AssessmentResultStatus.SUPPORTED_BY_EVIDENCE);
                boolean laborIncluded = items.stream()
                        .filter(i -> i.getStatus() == AssessmentResultStatus.SUPPORTED_BY_EVIDENCE)
                        .anyMatch(i -> "parts_and_labour".equalsIgnoreCase(i.getCoverageType())
                                || "labour".equalsIgnoreCase(i.getCoverageType()));
                assessment.setSummary(laborIncluded
                        ? "Supported by official OEM policy: Both replacement component and field labor fall within active warranty term."
                        : "Supported by official OEM policy: Component qualifies for manufacturer parts coverage under documented clause (labor billable).");
                if (!laborIncluded) {
                    whatWeDontKnow.add("Customer approval on standard visiting & technician labor tariff pending.");
                }
            } else if (anyPotential) {
                assessment.setResultStatus(AssessmentResultStatus.POTENTIAL_COVERAGE);
                assessment.setSummary("Potential coverage identified pending customer proof-of-purchase validation.");
            } else {
                assessment.setResultStatus(AssessmentResultStatus.NOT_SUPPORTED_BY_KNOWN_RULE);
                assessment.setSummary("Not supported by known manufacturer warranty rules. Appliance age exceeds documented warranty terms.");
            }
        }

        whatToAskNext.add("Verify terminal resistance / multimeter continuity on suspected " + component.replace('_', ' ') + ".");
        whatToAskNext.add("Confirm customer accepts diagnostic estimate before disassembly.");

        assessment.setAssessmentItems(items);
        assessment.setWhatWeKnow(whatWeKnow);
        assessment.setWhatWeDontKnow(whatWeDontKnow);
        assessment.setWhatToAskNext(whatToAskNext);
        saveAssessment(assessment, c);
        return assessment;
    }

    private Rule buildEasyRule(RuleDocument rule, int priority) {
        return new RuleBuilder()
                .name(rule.getRuleId() != null ? rule.getRuleId() : UUID.randomUUID().toString())
                .description(rule.getClauseRef() != null ? rule.getClauseRef() : "OEM Warranty Rule")
                .priority(priority)
                .when(f -> true)
                .then(f -> {
                    boolean hasPurchaseDate = Boolean.TRUE.equals(f.get("purchaseDatePresent"));
                    long months = f.get("monthsOld") instanceof Number n ? n.longValue() : 999L;
                    @SuppressWarnings("unchecked")
                    List<AssessmentItem> collector = f.get("items");

                    boolean labor = rule.isLaborCovered()
                            || "labour".equalsIgnoreCase(rule.getCoverageType())
                            || "parts_and_labour".equalsIgnoreCase(rule.getCoverageType());

                    AssessmentResultStatus itemStatus;
                    String reason;
                    if (!hasPurchaseDate) {
                        itemStatus = AssessmentResultStatus.POTENTIAL_COVERAGE;
                        reason = "Covered under " + rule.getDurationMonths() + "-month terms if purchase invoice validated.";
                    } else if (months <= rule.getDurationMonths()) {
                        itemStatus = AssessmentResultStatus.SUPPORTED_BY_EVIDENCE;
                        reason = "Product age (" + months + " mos) within rule limit (" + rule.getDurationMonths() + " mos). " +
                                (labor ? "Parts & labor covered." : "Parts only; labor billable.");
                    } else {
                        itemStatus = AssessmentResultStatus.NOT_SUPPORTED_BY_KNOWN_RULE;
                        reason = "Product age (" + months + " mos) exceeds max term (" + rule.getDurationMonths() + " mos).";
                    }

                    collector.add(new AssessmentItem(
                            rule.getRuleId(),
                            rule.getComponent(),
                            rule.getCoverageType(),
                            itemStatus,
                            reason,
                            rule.getClauseRef(),
                            rule.getSourceUrl(),
                            rule.getDurationMonths()
                    ));
                })
                .build();
    }

    private Instant resolvePurchaseDate(DeviceIdentity device, List<ExtractedFact> facts, List<String> whatWeKnow) {
        if (device.getPurchaseDate() != null) {
            return device.getPurchaseDate();
        }
        // Prefer PURCHASE_DATE fact over MFG_DATE if present
        for (ExtractedFact f : facts) {
            if ("PURCHASE_DATE".equalsIgnoreCase(f.getFieldName())) {
                Instant parsed = tryParseDate(f.getNormalizedValue());
                if (parsed != null) {
                    whatWeKnow.add("Purchase date resolved from invoice fact (" + f.getNormalizedValue() + ")");
                    return parsed;
                }
            }
        }
        for (ExtractedFact f : facts) {
            if ("MFG_DATE".equalsIgnoreCase(f.getFieldName())) {
                Instant parsed = tryParseDate(f.getNormalizedValue());
                Instant effective = parsed != null ? parsed : Instant.now().minus(3 * 365L, ChronoUnit.DAYS);
                whatWeKnow.add("Estimated age from Mfg Date (" + f.getNormalizedValue() + ")");
                return effective;
            }
        }
        return null;
    }

    private Instant tryParseDate(String val) {
        if (val == null || val.isBlank()) return null;
        String trimmed = val.trim();
        try {
            return Instant.parse(trimmed);
        } catch (Exception ignored) {}
        try {
            return LocalDate.parse(trimmed, DateTimeFormatter.ISO_LOCAL_DATE).atStartOfDay().toInstant(ZoneOffset.UTC);
        } catch (Exception ignored) {}
        try {
            return YearMonth.parse(trimmed, DateTimeFormatter.ofPattern("MM/yyyy")).atDay(1).atStartOfDay().toInstant(ZoneOffset.UTC);
        } catch (Exception ignored) {}
        return null;
    }

    private List<RuleDocument> findRules(String brand, String category, String component) {
        try {
            if (ruleRepo != null && canQueryMongo()) {
                List<RuleDocument> dbRules = ruleRepo.findByBrandAndApprovalStatus(brand, HUMAN_APPROVED);
                if (dbRules != null && !dbRules.isEmpty()) {
                    return filterRules(dbRules, brand, category, component);
                }
            }
        } catch (Exception e) {
            onMongoFailure("findRules", e);
        }
        return filterRules(memoryRules.values(), brand, category, component);
    }

    private List<RuleDocument> filterRules(Collection<RuleDocument> source, String brand, String category, String component) {
        return source.stream()
                .filter(r -> HUMAN_APPROVED.equalsIgnoreCase(r.getApprovalStatus()))
                .filter(r -> r.getBrand() != null && r.getBrand().equalsIgnoreCase(brand))
                .filter(r -> category == null || category.isBlank()
                        || r.getProductCategory() == null || r.getProductCategory().isBlank()
                        || category.equalsIgnoreCase(r.getProductCategory()))
                .filter(r -> r.getComponent() != null && component.equalsIgnoreCase(r.getComponent()))
                .sorted(Comparator.comparing(RuleDocument::getRuleId, Comparator.nullsLast(String::compareTo)))
                .toList();
    }

    private void saveAssessment(AssessmentDocument doc, CaseDocument c) {
        try {
            if (assessmentRepo != null && canQueryMongo()) assessmentRepo.save(doc);
        } catch (Exception e) {
            onMongoFailure("saveAssessment", e);
        }
        memoryAssessments.put(doc.getCaseId(), doc);
        if (!"OVERRIDDEN".equalsIgnoreCase(c.getStatus())) {
            c.setStatus("ASSESSED");
            caseService.updateCase(c);
        }
        auditService.record(c.getId(), c.getOrganizationId(), "RULE_EVALUATED", "EasyRules-4.1.0",
                "Evaluated " + doc.getAssessmentItems().size() + " rules. Outcome: " + doc.getResultStatus(),
                Map.of("status", doc.getResultStatus().name()));
    }

    public Optional<AssessmentDocument> getLatestAssessment(String caseId) {
        try {
            if (assessmentRepo != null && canQueryMongo()) {
                Optional<AssessmentDocument> doc = assessmentRepo.findFirstByCaseIdOrderByEvaluatedAtDesc(caseId);
                if (doc.isPresent()) return doc;
            }
        } catch (Exception e) {
            onMongoFailure("getLatestAssessment", e);
        }
        return Optional.ofNullable(memoryAssessments.get(caseId));
    }

    public List<RuleDocument> getAllRules() {
        try {
            if (ruleRepo != null && canQueryMongo()) {
                List<RuleDocument> dbList = ruleRepo.findAll();
                if (dbList != null && !dbList.isEmpty()) return dbList;
            }
        } catch (Exception e) {
            onMongoFailure("getAllRules", e);
        }
        return new ArrayList<>(memoryRules.values());
    }

    public RuleDocument saveRule(RuleDocument rule) {
        if (rule.getRuleId() == null || rule.getRuleId().isBlank()) {
            rule.setRuleId(rule.getId() != null && !rule.getId().isBlank()
                    ? rule.getId()
                    : "RULE-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }
        if (rule.getId() == null || rule.getId().isBlank()) {
            rule.setId(rule.getRuleId());
        }
        if (rule.getApprovedAt() == null) {
            rule.setApprovedAt(Instant.now());
        }
        if (rule.getApprovalStatus() == null || rule.getApprovalStatus().isBlank()) {
            rule.setApprovalStatus(HUMAN_APPROVED);
        }
        if (!rule.isLaborCovered() && rule.getCoverageType() != null) {
            String cov = rule.getCoverageType().toLowerCase();
            if ("labour".equals(cov) || "parts_and_labour".equals(cov)) {
                rule.setLaborCovered(true);
            }
        }
        try {
            if (ruleRepo != null && canQueryMongo()) {
                RuleDocument saved = ruleRepo.save(rule);
                memoryRules.put(saved.getId(), saved);
                return saved;
            }
        } catch (Exception e) {
            onMongoFailure("saveRule", e);
        }
        memoryRules.put(rule.getId(), rule);
        return rule;
    }

    public boolean deleteRule(String id) {
        try {
            if (ruleRepo != null && canQueryMongo()) {
                ruleRepo.deleteById(id);
                ruleRepo.deleteByRuleId(id);
            }
        } catch (Exception e) {
            onMongoFailure("deleteRule", e);
        }
        boolean removed = memoryRules.remove(id) != null;
        if (!removed) {
            removed = memoryRules.entrySet().removeIf(entry ->
                    id.equals(entry.getValue().getId()) || id.equals(entry.getValue().getRuleId()));
        }
        return removed;
    }
}
