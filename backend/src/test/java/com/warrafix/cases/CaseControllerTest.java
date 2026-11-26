package com.warrafix.cases;

import com.warrafix.audit.AuditService;
import com.warrafix.config.GlobalExceptionHandler;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class CaseControllerTest {

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        CaseService service = new CaseService(new AuditService());
        CaseController controller = new CaseController(service);
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void technicianList_onlyReturnsAssignedCases() throws Exception {
        mockMvc.perform(get("/api/v1/cases")
                        .header("X-Org-Id", "org-demo")
                        .header("X-User-Role", "TECHNICIAN")
                        .header("X-User-Name", "Mohammed Farooq"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id").value("CASE-DEMO-002"));
    }

    @Test
    void adminList_returnsAllOrgCases() throws Exception {
        mockMvc.perform(get("/api/v1/cases")
                        .header("X-Org-Id", "org-demo")
                        .header("X-User-Role", "ADMIN")
                        .header("X-User-Name", "Priya Deshmukh"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)));
    }

    @Test
    void createCase_setsWfPrefixAndNormalizedModel() throws Exception {
        String payload = """
                {
                  "customerName": "Kavitha Nair",
                  "issueSummary": "PCB relay burn mark",
                  "device": {
                    "brand": "IFB",
                    "category": "washing_machine",
                    "modelRaw": "senator-wxs/in",
                    "failureComponent": "pcb"
                  }
                }
                """;

        mockMvc.perform(post("/api/v1/cases")
                        .header("X-Org-Id", "org-demo")
                        .header("X-User-Name", "Rajesh Sharma")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.caseNumber", startsWith("WF-2026-")))
                .andExpect(jsonPath("$.createdBy").value("Rajesh Sharma"))
                .andExpect(jsonPath("$.technicianName").value("Rajesh Sharma"))
                .andExpect(jsonPath("$.device.modelNormalized").value("SENATOR-WXS"));
    }

    @Test
    void getCaseDifferentOrg_returns404() throws Exception {
        mockMvc.perform(get("/api/v1/cases/CASE-DEMO-001")
                        .header("X-Org-Id", "other-org"))
                .andExpect(status().isNotFound());
    }
}
