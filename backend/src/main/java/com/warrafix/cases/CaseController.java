package com.warrafix.cases;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/cases")
public class CaseController {

    private final CaseService service;

    public CaseController(CaseService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<CaseDocument> create(
            @RequestBody CaseDocument doc,
            @RequestHeader(value = "X-Org-Id", required = false, defaultValue = "org-demo") String orgId,
            @RequestHeader(value = "X-User-Name", required = false) String userName) {
        return ResponseEntity.ok(service.createCase(doc, orgId, userName));
    }

    @GetMapping
    public ResponseEntity<List<CaseDocument>> list(
            @RequestHeader(value = "X-Org-Id", required = false, defaultValue = "org-demo") String orgId,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Name", required = false) String userName) {
        return ResponseEntity.ok(service.listCases(orgId, role, userName));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CaseDocument> getById(
            @PathVariable("id") String id,
            @RequestHeader(value = "X-Org-Id", required = false, defaultValue = "org-demo") String orgId) {
        return service.getCase(id, orgId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<CaseDocument> update(
            @PathVariable("id") String id,
            @RequestBody CaseDocument doc) {
        doc.setId(id);
        return ResponseEntity.ok(service.updateCase(doc));
    }
}
