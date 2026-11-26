package com.warrafix.recalls;

import com.warrafix.audit.AuditService;
import com.warrafix.cases.CaseDocument;
import com.warrafix.cases.CaseService;
import com.warrafix.cases.DeviceIdentity;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class RecallServiceTest {

    private CaseService caseService;
    private RecallService recallService;

    @BeforeEach
    void setUp() {
        AuditService auditService = new AuditService();
        caseService = new CaseService(auditService);
        recallService = new RecallService(caseService, auditService);
    }

    @Test
    void samsungDemoCase_exactIdentifierMatch() {
        RecallCheckResult result = recallService.checkRecallsForCase("CASE-DEMO-001", "org-demo");
        assertEquals(RecallCheckStatus.EXACT_IDENTIFIER_MATCH, result.getStatus());
        assertFalse(result.getMatchedNotices().isEmpty());
        assertEquals("REC-IN-2024-SAM-0881", result.getMatchedNotices().get(0).getNoticeId());
    }

    @Test
    void lgDemoCase_noMatchInCheckedSourcesWithMandatoryDisclaimer() {
        RecallCheckResult result = recallService.checkRecallsForCase("CASE-DEMO-002", "org-demo");
        assertEquals(RecallCheckStatus.NO_MATCH_IN_CHECKED_SOURCES, result.getStatus());
        assertTrue(result.getMatchedNotices().isEmpty());
        assertTrue(result.getDisclaimer().contains("does not mean no recall exists"));
    }

    @Test
    void familyPrefixMatch_isCaseInsensitive() {
        RecallNoticeDocument customNotice = new RecallNoticeDocument();
        customNotice.setNoticeId("REC-TEST-001");
        customNotice.setBrand("Samsung");
        customNotice.setModelFamilyPrefix("wa65t"); // lowercase prefix
        customNotice.setTitle("Test Prefix Campaign");
        recallService.saveNotice(customNotice);

        CaseDocument c = new CaseDocument();
        DeviceIdentity dev = new DeviceIdentity();
        dev.setBrand("Samsung");
        dev.setModelRaw("WA65T9999ZZ");
        c.setDevice(dev);
        CaseDocument saved = caseService.createCase(c, "org-demo", "Rajesh Sharma");

        RecallCheckResult result = recallService.checkRecallsForCase(saved.getId(), "org-demo");
        assertEquals(RecallCheckStatus.MODEL_FAMILY_CANDIDATE, result.getStatus());
    }
}
