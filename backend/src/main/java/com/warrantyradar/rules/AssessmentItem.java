package com.warrantyradar.rules;

public class AssessmentItem {
    private String ruleId;
    private String component;
    private String coverageType;
    private AssessmentResultStatus status;
    private String reason;
    private String clauseRef;
    private String sourceUrl;
    private int durationMonths;

    public AssessmentItem() {}

    public AssessmentItem(String ruleId, String component, String coverageType, AssessmentResultStatus status, String reason, String clauseRef, String sourceUrl, int durationMonths) {
        this.ruleId = ruleId;
        this.component = component;
        this.coverageType = coverageType;
        this.status = status;
        this.reason = reason;
        this.clauseRef = clauseRef;
        this.sourceUrl = sourceUrl;
        this.durationMonths = durationMonths;
    }

    public String getRuleId() { return ruleId; }
    public void setRuleId(String ruleId) { this.ruleId = ruleId; }

    public String getComponent() { return component; }
    public void setComponent(String component) { this.component = component; }

    public String getCoverageType() { return coverageType; }
    public void setCoverageType(String coverageType) { this.coverageType = coverageType; }

    public AssessmentResultStatus getStatus() { return status; }
    public void setStatus(AssessmentResultStatus status) { this.status = status; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getClauseRef() { return clauseRef; }
    public void setClauseRef(String clauseRef) { this.clauseRef = clauseRef; }

    public String getSourceUrl() { return sourceUrl; }
    public void setSourceUrl(String sourceUrl) { this.sourceUrl = sourceUrl; }

    public int getDurationMonths() { return durationMonths; }
    public void setDurationMonths(int durationMonths) { this.durationMonths = durationMonths; }
}
