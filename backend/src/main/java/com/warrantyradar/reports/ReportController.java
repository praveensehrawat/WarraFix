package com.warrantyradar.reports;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/cases")
public class ReportController {

    private final ReportService service;

    public ReportController(ReportService service) {
        this.service = service;
    }

    @GetMapping("/{caseId}/report")
    public ResponseEntity<byte[]> getReportPdf(
            @PathVariable("caseId") String caseId,
            @RequestHeader(value = "X-Org-Id", required = false, defaultValue = "org-demo") String orgId) throws Exception {
        byte[] pdfBytes = service.generateEvidencePacketPdf(caseId, orgId);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("inline", "WarrantyRadar_Evidence_Packet_" + caseId + ".pdf");
        headers.setCacheControl("must-revalidate, post-check=0, pre-check=0");

        return ResponseEntity.ok()
                .headers(headers)
                .body(pdfBytes);
    }
}
