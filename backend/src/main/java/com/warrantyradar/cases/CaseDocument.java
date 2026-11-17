package com.warrantyradar.cases;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "repair_cases")
public class CaseDocument {
    @Id
    private String id;

    @Field("organization_id")
    private String organizationId = "org-demo";

    @Field("case_number")
    private String caseNumber;

    @Field("created_by")
    private String createdBy;

    @Field("technician_name")
    private String technicianName = "Field Tech";

    @Field("customer_name")
    private String customerName;

    @Field("customer_phone")
    private String customerPhone;

    @Field("service_location")
    private String serviceLocation;

    private String status = "OPEN"; // OPEN, WAITING_EVIDENCE, ASSESSED, CLOSED

    @Field("issue_summary")
    private String issueSummary;

    private DeviceIdentity device;

    @Field("evidence_ids")
    private List<String> evidenceIds = new ArrayList<>();

    @Field("opened_at")
    private Instant openedAt;

    @Field("updated_at")
    private Instant updatedAt;

    @Field("closed_at")
    private Instant closedAt;

    public CaseDocument() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getOrganizationId() { return organizationId; }
    public void setOrganizationId(String organizationId) { this.organizationId = organizationId; }

    public String getCaseNumber() { return caseNumber; }
    public void setCaseNumber(String caseNumber) { this.caseNumber = caseNumber; }

    public String getCreatedBy() { return createdBy; }
    public void setCreatedBy(String createdBy) { this.createdBy = createdBy; }

    public String getTechnicianName() { return technicianName; }
    public void setTechnicianName(String technicianName) { this.technicianName = technicianName; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }

    public String getServiceLocation() { return serviceLocation; }
    public void setServiceLocation(String serviceLocation) { this.serviceLocation = serviceLocation; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getIssueSummary() { return issueSummary; }
    public void setIssueSummary(String issueSummary) { this.issueSummary = issueSummary; }

    public DeviceIdentity getDevice() { return device; }
    public void setDevice(DeviceIdentity device) { this.device = device; }

    public List<String> getEvidenceIds() { return evidenceIds; }
    public void setEvidenceIds(List<String> evidenceIds) { this.evidenceIds = evidenceIds; }

    public Instant getOpenedAt() { return openedAt; }
    public void setOpenedAt(Instant openedAt) { this.openedAt = openedAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }

    public Instant getClosedAt() { return closedAt; }
    public void setClosedAt(Instant closedAt) { this.closedAt = closedAt; }
}
