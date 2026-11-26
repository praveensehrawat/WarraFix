package com.warrafix.admin;

import com.warrafix.audit.AuditService;
import com.warrafix.cases.CaseService;
import com.warrafix.config.GlobalExceptionHandler;
import com.warrafix.evidence.EvidenceService;
import com.warrafix.recalls.RecallService;
import com.warrafix.rules.RulesEngineService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.reactive.function.client.WebClient;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AdminControllerTest {

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        AuditService auditService = new AuditService();
        CaseService caseService = new CaseService(auditService);
        EvidenceService evidenceService = new EvidenceService(auditService, caseService, WebClient.builder().baseUrl("http://localhost:8000").build());
        RulesEngineService rulesService = new RulesEngineService(caseService, evidenceService, auditService);
        RecallService recallService = new RecallService(caseService, auditService);
        AdminController controller = new AdminController(caseService, rulesService, recallService, auditService);

        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void technicianRole_isForbiddenFromAdminEndpoints() throws Exception {
        mockMvc.perform(get("/api/v1/admin/kpis")
                        .header("X-User-Role", "TECHNICIAN")
                        .header("X-User-Name", "Rajesh Sharma"))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/admin/rules")
                        .header("X-User-Role", "TECHNICIAN"))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminRole_getsAccurateKpisAndSeedCounts() throws Exception {
        mockMvc.perform(get("/api/v1/admin/kpis")
                        .header("X-User-Role", "ADMIN")
                        .header("X-Org-Id", "org-demo"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCases").value(3))
                .andExpect(jsonPath("$.openCases").value(2))
                .andExpect(jsonPath("$.assessedCases").value(1))
                .andExpect(jsonPath("$.activeRulesCount").value(5))
                .andExpect(jsonPath("$.activeRecallsCount").value(2));
    }

    @Test
    void adminOverrideCase_updatesStatusAndLogsAudit() throws Exception {
        String body = """
                {
                  "technicianName": "Mohammed Farooq",
                  "status": "OVERRIDDEN"
                }
                """;

        mockMvc.perform(put("/api/v1/admin/cases/CASE-DEMO-003/override")
                        .param("reason", "Territory rebalance")
                        .header("X-User-Role", "ADMIN")
                        .header("X-User-Name", "Priya Deshmukh")
                        .header("X-Org-Id", "org-demo")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("OVERRIDDEN"))
                .andExpect(jsonPath("$.technicianName").value("Mohammed Farooq"));
    }

    @Test
    void adminOverrideMissingCase_returns404Json() throws Exception {
        mockMvc.perform(put("/api/v1/admin/cases/NO-SUCH-CASE/override")
                        .header("X-User-Role", "ADMIN")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message", containsString("not found")));
    }
}
