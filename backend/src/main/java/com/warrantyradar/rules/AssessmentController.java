package com.warrantyradar.rules;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/cases")
public class AssessmentController {

    private final RulesEngineService engineService;

    public AssessmentController(RulesEngineService engineService) {
        this.engineService = engineService;
    }

    @PostMapping("/{caseId}/assessments")
    public ResponseEntity<AssessmentDocument> runAssessment(
            @PathVariable("caseId") String caseId,
            @RequestHeader(value = "X-Org-Id", required = false, defaultValue = "org-demo") String orgId) {
        return ResponseEntity.ok(engineService.runAssessment(caseId, orgId));
    }

    @GetMapping("/{caseId}/assessments/latest")
    public ResponseEntity<AssessmentDocument> getLatestAssessment(@PathVariable("caseId") String caseId) {
        return engineService.getLatestAssessment(caseId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
