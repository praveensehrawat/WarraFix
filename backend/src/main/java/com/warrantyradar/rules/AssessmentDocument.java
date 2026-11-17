package com.warrantyradar.rules;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "assessments")
public class AssessmentDocument {
    @Id
    private String id;

    @Field("case_id")
    private String caseId;

    @Field("organization_id")
    private String organizationId = "org-demo";

    @Field("result_status")
    private AssessmentResultStatus resultStatus;

    private String summary;

    @Field("assessment_items")
    private List<AssessmentItem> assessmentItems = new ArrayList<>();

    // The signature "Unknown" panel
    @Field("what_we_know")
    private List<String> whatWeKnow = new ArrayList<>();

    @Field("what_we_dont_know")
    private List<String> whatWeDontKnow = new ArrayList<>();

    @Field("what_to_ask_next")
    private List<String> whatToAskNext = new ArrayList<>();

    @Field("evaluated_at")
    private Instant evaluatedAt;

    @Field("evaluated_by")
    private String evaluatedBy = "EasyRules-Deterministic-Engine";

    public AssessmentDocument() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCaseId() { return caseId; }
    public void setCaseId(String caseId) { this.caseId = caseId; }

    public String getOrganizationId() { return organizationId; }
    public void setOrganizationId(String organizationId) { this.organizationId = organizationId; }

    public AssessmentResultStatus getResultStatus() { return resultStatus; }
    public void setResultStatus(AssessmentResultStatus resultStatus) { this.resultStatus = resultStatus; }

    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }

    public List<AssessmentItem> getAssessmentItems() { return assessmentItems; }
    public void setAssessmentItems(List<AssessmentItem> assessmentItems) { this.assessmentItems = assessmentItems; }

    public List<String> getWhatWeKnow() { return whatWeKnow; }
    public void setWhatWeKnow(List<String> whatWeKnow) { this.whatWeKnow = whatWeKnow; }

    public List<String> getWhatWeDontKnow() { return whatWeDontKnow; }
    public void setWhatWeDontKnow(List<String> whatWeDontKnow) { this.whatWeDontKnow = whatWeDontKnow; }

    public List<String> getWhatToAskNext() { return whatToAskNext; }
    public void setWhatToAskNext(List<String> whatToAskNext) { this.whatToAskNext = whatToAskNext; }

    public Instant getEvaluatedAt() { return evaluatedAt; }
    public void setEvaluatedAt(Instant evaluatedAt) { this.evaluatedAt = evaluatedAt; }

    public String getEvaluatedBy() { return evaluatedBy; }
    public void setEvaluatedBy(String evaluatedBy) { this.evaluatedBy = evaluatedBy; }
}
