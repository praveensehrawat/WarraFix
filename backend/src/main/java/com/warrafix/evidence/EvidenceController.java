package com.warrafix.evidence;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class EvidenceController {

    private final EvidenceService service;

    public EvidenceController(EvidenceService service) {
        this.service = service;
    }

    @PostMapping("/cases/{caseId}/evidence")
    public ResponseEntity<EvidenceDocument> upload(
            @PathVariable("caseId") String caseId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "evidenceType", required = false, defaultValue = "LABEL_PHOTO") String evidenceType,
            @RequestHeader(value = "X-Org-Id", required = false, defaultValue = "org-demo") String orgId,
            @RequestHeader(value = "X-User-Name", required = false, defaultValue = "Technician") String userName) throws Exception {
        return ResponseEntity.ok(service.uploadEvidence(caseId, orgId, evidenceType, userName, file));
    }

    @GetMapping("/cases/{caseId}/evidence")
    public ResponseEntity<List<EvidenceDocument>> listEvidence(@PathVariable("caseId") String caseId) {
        return ResponseEntity.ok(service.getEvidenceForCase(caseId));
    }

    @GetMapping("/cases/{caseId}/facts")
    public ResponseEntity<List<ExtractedFact>> listFacts(@PathVariable("caseId") String caseId) {
        return ResponseEntity.ok(service.getFactsForCase(caseId));
    }

    @PostMapping("/facts/{factId}/confirm")
    public ResponseEntity<ExtractedFact> confirmFact(
            @PathVariable("factId") String factId,
            @RequestHeader(value = "X-Org-Id", required = false, defaultValue = "org-demo") String orgId,
            @RequestBody Map<String, String> body) {
        String correctedValue = body.get("value");
        String technicianName = body.getOrDefault("technicianName", "Field Technician");
        return ResponseEntity.ok(service.confirmFact(factId, orgId, correctedValue, technicianName));
    }
}
