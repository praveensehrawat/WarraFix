package com.warrantyradar.recalls;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class RecallController {

    private final RecallService service;

    public RecallController(RecallService service) {
        this.service = service;
    }

    @PostMapping("/cases/{caseId}/recall-checks")
    public ResponseEntity<RecallCheckResult> runRecallCheck(
            @PathVariable("caseId") String caseId,
            @RequestHeader(value = "X-Org-Id", required = false, defaultValue = "org-demo") String orgId) {
        return ResponseEntity.ok(service.checkRecallsForCase(caseId, orgId));
    }

    @GetMapping("/cases/{caseId}/recall-checks/latest")
    public ResponseEntity<RecallCheckResult> getLatestRecallCheck(@PathVariable("caseId") String caseId) {
        return service.getLatestRecallResult(caseId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/recalls/notices")
    public ResponseEntity<List<RecallNoticeDocument>> getAllNotices() {
        return ResponseEntity.ok(service.getAllNotices());
    }
}
