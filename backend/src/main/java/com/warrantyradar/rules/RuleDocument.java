package com.warrantyradar.rules;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.Instant;

@Document(collection = "warranty_rules")
public class RuleDocument {
    @Id
    private String id;

    @Field("rule_id")
    private String ruleId;

    private String market = "IN";
    private String brand;

    @Field("product_category")
    private String productCategory;

    private String component; // motor, compressor, drum, drain_pump, general

    @Field("coverage_type")
    private String coverageType; // parts_only, labour, parts_and_labour, none

    @Field("duration_months")
    private int durationMonths;

    @Field("purchase_proof_required")
    private boolean purchaseProofRequired = true;

    @Field("labor_covered")
    private boolean laborCovered = false;

    @Field("approval_status")
    private String approvalStatus = "human_approved"; // ONLY human_approved rules are authoritative!

    @Field("source_version_id")
    private String sourceVersionId;

    @Field("clause_ref")
    private String clauseRef;

    @Field("source_url")
    private String sourceUrl;

    @Field("approved_by")
    private String approvedBy;

    @Field("approved_at")
    private Instant approvedAt;

    public RuleDocument() {}

    public RuleDocument(String ruleId, String brand, String productCategory, String component, String coverageType, int durationMonths, String clauseRef, String sourceUrl) {
        this.ruleId = ruleId;
        this.brand = brand;
        this.productCategory = productCategory;
        this.component = component;
        this.coverageType = coverageType;
        this.durationMonths = durationMonths;
        this.clauseRef = clauseRef;
        this.sourceUrl = sourceUrl;
        this.approvalStatus = "human_approved";
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getRuleId() { return ruleId; }
    public void setRuleId(String ruleId) { this.ruleId = ruleId; }

    public String getMarket() { return market; }
    public void setMarket(String market) { this.market = market; }

    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }

    public String getProductCategory() { return productCategory; }
    public void setProductCategory(String productCategory) { this.productCategory = productCategory; }

    public String getComponent() { return component; }
    public void setComponent(String component) { this.component = component; }

    public String getCoverageType() { return coverageType; }
    public void setCoverageType(String coverageType) { this.coverageType = coverageType; }

    public int getDurationMonths() { return durationMonths; }
    public void setDurationMonths(int durationMonths) { this.durationMonths = durationMonths; }

    public boolean isPurchaseProofRequired() { return purchaseProofRequired; }
    public void setPurchaseProofRequired(boolean purchaseProofRequired) { this.purchaseProofRequired = purchaseProofRequired; }

    public boolean isLaborCovered() { return laborCovered; }
    public void setLaborCovered(boolean laborCovered) { this.laborCovered = laborCovered; }

    public String getApprovalStatus() { return approvalStatus; }
    public void setApprovalStatus(String approvalStatus) { this.approvalStatus = approvalStatus; }

    public String getSourceVersionId() { return sourceVersionId; }
    public void setSourceVersionId(String sourceVersionId) { this.sourceVersionId = sourceVersionId; }

    public String getClauseRef() { return clauseRef; }
    public void setClauseRef(String clauseRef) { this.clauseRef = clauseRef; }

    public String getSourceUrl() { return sourceUrl; }
    public void setSourceUrl(String sourceUrl) { this.sourceUrl = sourceUrl; }

    public String getApprovedBy() { return approvedBy; }
    public void setApprovedBy(String approvedBy) { this.approvedBy = approvedBy; }

    public Instant getApprovedAt() { return approvedAt; }
    public void setApprovedAt(Instant approvedAt) { this.approvedAt = approvedAt; }
}
