package com.warrafix.rules;

import com.warrafix.audit.AuditService;
import com.warrafix.cases.CaseDocument;
import com.warrafix.cases.CaseService;
import com.warrafix.cases.DeviceIdentity;
import com.warrafix.evidence.EvidenceService;
import com.warrafix.recalls.RecallService;
import com.warrafix.reports.ReportService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import static org.junit.jupiter.api.Assertions.*;

class RulesEngineServiceTest {

    private CaseService caseService;
    private RulesEngineService rulesEngineService;
    private ReportService reportService;

    @BeforeEach
    void setUp() {
        AuditService auditService = new AuditService();
        caseService = new CaseService(auditService);
        EvidenceService evidenceService = new EvidenceService(auditService, caseService, WebClient.builder().baseUrl("http://localhost:8000").build());
        rulesEngineService = new RulesEngineService(caseService, evidenceService, auditService);
        RecallService recallService = new RecallService(caseService, auditService);
        reportService = new ReportService(caseService, evidenceService, rulesEngineService, recallService, auditService);
    }

    @Test
    void demoCase1_samsungMotor3Years_returnsSupportedPartsOnly() {
        AssessmentDocument doc = rulesEngineService.runAssessment("CASE-DEMO-001", "org-demo");

        assertEquals(AssessmentResultStatus.SUPPORTED_BY_EVIDENCE, doc.getResultStatus());
        assertFalse(doc.getAssessmentItems().isEmpty());
        AssessmentItem item = doc.getAssessmentItems().get(0);
        assertEquals("RULE-SAM-WM-MTR-01", item.getRuleId());
        assertEquals("parts_only", item.getCoverageType());
        assertTrue(doc.getSummary().toLowerCase().contains("labor billable"));
    }

    @Test
    void demoCase2_lgMotor11Years_returnsNotSupportedByKnownRule() {
        AssessmentDocument doc = rulesEngineService.runAssessment("CASE-DEMO-002", "org-demo");

        assertEquals(AssessmentResultStatus.NOT_SUPPORTED_BY_KNOWN_RULE, doc.getResultStatus());
        assertFalse(doc.getAssessmentItems().isEmpty());
        assertEquals(AssessmentResultStatus.NOT_SUPPORTED_BY_KNOWN_RULE, doc.getAssessmentItems().get(0).getStatus());
    }

    @Test
    void demoCase3_whirlpoolDrainPump16Months_returnsSupportedPartsAndLabour() {
        AssessmentDocument doc = rulesEngineService.runAssessment("CASE-DEMO-003", "org-demo");

        assertEquals(AssessmentResultStatus.SUPPORTED_BY_EVIDENCE, doc.getResultStatus());
        AssessmentItem item = doc.getAssessmentItems().get(0);
        assertEquals("parts_and_labour", item.getCoverageType());
        assertTrue(item.getReason().contains("Parts & labor covered"));
    }

    @Test
    void missingPurchaseDate_returnsPotentialCoverage() {
        CaseDocument custom = new CaseDocument();
        custom.setCustomerName("Test Customer");
        DeviceIdentity dev = new DeviceIdentity();
        dev.setBrand("IFB");
        dev.setCategory("washing_machine");
        dev.setModelRaw("SENATOR-WXS");
        dev.setFailureComponent("pcb");
        custom.setDevice(dev);

        CaseDocument saved = caseService.createCase(custom, "org-demo", "Rajesh Sharma");
        AssessmentDocument doc = rulesEngineService.runAssessment(saved.getId(), "org-demo");

        assertEquals(AssessmentResultStatus.POTENTIAL_COVERAGE, doc.getResultStatus());
        assertFalse(doc.getWhatWeDontKnow().isEmpty());
    }

    @Test
    void unknownComponent_returnsSourceReviewRequired() {
        CaseDocument custom = new CaseDocument();
        custom.setCustomerName("Test Customer");
        DeviceIdentity dev = new DeviceIdentity();
        dev.setBrand("Bosch");
        dev.setCategory("washing_machine");
        dev.setModelRaw("WAJ2426AIN");
        dev.setPurchaseDate(Instant.now().minus(180, ChronoUnit.DAYS));
        dev.setFailureComponent("spider_shaft");
        custom.setDevice(dev);

        CaseDocument saved = caseService.createCase(custom, "org-demo", "Rajesh Sharma");
        AssessmentDocument doc = rulesEngineService.runAssessment(saved.getId(), "org-demo");

        assertEquals(AssessmentResultStatus.SOURCE_REVIEW_REQUIRED, doc.getResultStatus());
    }

    @Test
    void pdfReport_generatesValidPdfBytes() throws Exception {
        byte[] pdf = reportService.generateEvidencePacketPdf("CASE-DEMO-001", "org-demo");
        assertNotNull(pdf);
        assertTrue(pdf.length > 1000);
        String header = new String(pdf, 0, 5);
        assertEquals("%PDF-", header);
    }
}
