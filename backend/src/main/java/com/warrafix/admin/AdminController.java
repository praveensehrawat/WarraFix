package com.warrafix.admin;

import com.warrafix.audit.AuditEvent;
import com.warrafix.audit.AuditService;
import com.warrafix.cases.CaseDocument;
import com.warrafix.cases.CaseService;
import com.warrafix.recalls.RecallNoticeDocument;
import com.warrafix.recalls.RecallService;
import com.warrafix.rules.RuleDocument;
import com.warrafix.rules.RulesEngineService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {

    private final CaseService caseService;
    private final RulesEngineService rulesService;
    private final RecallService recallService;
    private final AuditService auditService;

    public AdminController(CaseService caseService,
                           RulesEngineService rulesService,
                           RecallService recallService,
                           AuditService auditService) {
        this.caseService = caseService;
        this.rulesService = rulesService;
        this.recallService = recallService;
        this.auditService = auditService;
    }

    private boolean isNotAdmin(String role) {
        return role == null || !"ADMIN".equalsIgnoreCase(role.trim());
    }

    private <T> ResponseEntity<T> forbidden() {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    }

    // --- KPI Metrics Dashboard ---
    @GetMapping("/kpis")
    public ResponseEntity<?> getKpis(
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-Org-Id", required = false, defaultValue = "org-demo") String orgId) {
        if (isNotAdmin(role)) return forbidden();

        List<CaseDocument> allCases = caseService.listCases(orgId, "ADMIN", null);
        List<RuleDocument> allRules = rulesService.getAllRules();
        List<RecallNoticeDocument> allRecalls = recallService.getAllNotices();

        Map<String, Long> statusCounts = allCases.stream()
                .collect(Collectors.groupingBy(c -> c.getStatus() != null ? c.getStatus() : "UNKNOWN", Collectors.counting()));

        Set<String> activeTechs = allCases.stream()
                .map(CaseDocument::getTechnicianName)
                .filter(Objects::nonNull)
                .collect(Collectors.toCollection(TreeSet::new));

        Map<String, Long> componentCounts = allCases.stream()
                .filter(c -> c.getDevice() != null && c.getDevice().getFailureComponent() != null)
                .collect(Collectors.groupingBy(c -> c.getDevice().getFailureComponent(), Collectors.counting()));

        long openAndPending = statusCounts.getOrDefault("OPEN", 0L)
                + statusCounts.getOrDefault("WAITING_EVIDENCE", 0L)
                + statusCounts.getOrDefault("IN_PROGRESS", 0L);

        Map<String, Object> kpis = new LinkedHashMap<>();
        kpis.put("totalCases", allCases.size());
        kpis.put("openCases", openAndPending);
        kpis.put("assessedCases", statusCounts.getOrDefault("ASSESSED", 0L));
        kpis.put("overriddenCases", statusCounts.getOrDefault("OVERRIDDEN", 0L));
        kpis.put("closedCases", statusCounts.getOrDefault("CLOSED", 0L));
        kpis.put("activeRulesCount", allRules.size());
        kpis.put("activeRecallsCount", allRecalls.size());
        kpis.put("activeTechnicians", activeTechs);
        kpis.put("failingComponents", componentCounts);

        return ResponseEntity.ok(kpis);
    }

    // --- All Cases (Master Oversight) ---
    @GetMapping("/cases")
    public ResponseEntity<?> listAllCases(
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-Org-Id", required = false, defaultValue = "org-demo") String orgId,
            @RequestParam(value = "technician", required = false) String technician) {
        if (isNotAdmin(role)) return forbidden();

        List<CaseDocument> cases = caseService.listCases(orgId, "ADMIN", null);
        if (technician != null && !technician.isBlank() && !"ALL".equalsIgnoreCase(technician)) {
            cases = cases.stream()
                    .filter(c -> c.getTechnicianName() != null && c.getTechnicianName().equalsIgnoreCase(technician))
                    .toList();
        }
        return ResponseEntity.ok(cases);
    }

    // --- Admin Case Override & Modification ---
    @PutMapping("/cases/{caseId}/override")
    public ResponseEntity<?> overrideCase(
            @PathVariable("caseId") String caseId,
            @RequestBody CaseDocument updates,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-Org-Id", required = false, defaultValue = "org-demo") String orgId,
            @RequestHeader(value = "X-User-Name", required = false, defaultValue = "Priya Deshmukh") String adminName,
            @RequestParam(value = "reason", required = false, defaultValue = "Management review override") String reason) {
        if (isNotAdmin(role)) return forbidden();

        CaseDocument overridden = caseService.adminOverrideCase(caseId, updates, orgId, adminName, reason);
        return ResponseEntity.ok(overridden);
    }

    // --- Warranty Policy Rules Hub ---
    @GetMapping("/rules")
    public ResponseEntity<?> listRules(
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (isNotAdmin(role)) return forbidden();
        return ResponseEntity.ok(rulesService.getAllRules());
    }

    @PostMapping("/rules")
    public ResponseEntity<?> createRule(
            @RequestBody RuleDocument rule,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-Org-Id", required = false, defaultValue = "org-demo") String orgId,
            @RequestHeader(value = "X-User-Name", required = false, defaultValue = "Priya Deshmukh") String adminName) {
        if (isNotAdmin(role)) return forbidden();
        RuleDocument saved = rulesService.saveRule(rule);
        auditService.record("GLOBAL-RULES", orgId, "RULE_CREATED", adminName,
                "Published human-approved rule " + saved.getRuleId() + " for " + saved.getBrand() + " " + saved.getComponent() + ".",
                Map.of("ruleId", saved.getRuleId()));
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/rules/{id}")
    public ResponseEntity<?> deleteRule(
            @PathVariable("id") String id,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-Org-Id", required = false, defaultValue = "org-demo") String orgId,
            @RequestHeader(value = "X-User-Name", required = false, defaultValue = "Priya Deshmukh") String adminName) {
        if (isNotAdmin(role)) return forbidden();
        boolean deleted = rulesService.deleteRule(id);
        if (deleted) {
            auditService.record("GLOBAL-RULES", orgId, "RULE_REMOVED", adminName,
                    "Removed warranty rule " + id + " from EasyRules policy engine.", Map.of("ruleId", id));
        }
        return ResponseEntity.ok(Map.of("success", deleted, "id", id));
    }

    // --- Recall Notices & Safety Bulletins Hub ---
    @GetMapping("/recalls")
    public ResponseEntity<?> listRecalls(
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (isNotAdmin(role)) return forbidden();
        return ResponseEntity.ok(recallService.getAllNotices());
    }

    @PostMapping("/recalls")
    public ResponseEntity<?> createRecall(
            @RequestBody RecallNoticeDocument notice,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-Org-Id", required = false, defaultValue = "org-demo") String orgId,
            @RequestHeader(value = "X-User-Name", required = false, defaultValue = "Priya Deshmukh") String adminName) {
        if (isNotAdmin(role)) return forbidden();
        RecallNoticeDocument saved = recallService.saveNotice(notice);
        auditService.record("GLOBAL-RECALLS", orgId, "RECALL_PUBLISHED", adminName,
                "Published safety bulletin " + saved.getNoticeId() + " (" + saved.getBrand() + ").",
                Map.of("noticeId", saved.getNoticeId()));
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/recalls/{id}")
    public ResponseEntity<?> deleteRecall(
            @PathVariable("id") String id,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-Org-Id", required = false, defaultValue = "org-demo") String orgId,
            @RequestHeader(value = "X-User-Name", required = false, defaultValue = "Priya Deshmukh") String adminName) {
        if (isNotAdmin(role)) return forbidden();
        boolean deleted = recallService.deleteNotice(id);
        if (deleted) {
            auditService.record("GLOBAL-RECALLS", orgId, "RECALL_ARCHIVED", adminName,
                    "Archived safety recall bulletin " + id + ".", Map.of("noticeId", id));
        }
        return ResponseEntity.ok(Map.of("success", deleted, "id", id));
    }

    // --- Organization Audit Trail ---
    @GetMapping("/audit")
    public ResponseEntity<?> getAuditTrail(
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-Org-Id", required = false, defaultValue = "org-demo") String orgId) {
        if (isNotAdmin(role)) return forbidden();
        List<AuditEvent> audit = auditService.getOrgAuditTrail(orgId);
        return ResponseEntity.ok(audit);
    }
}
