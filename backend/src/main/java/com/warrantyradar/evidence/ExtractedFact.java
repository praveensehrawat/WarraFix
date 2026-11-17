package com.warrantyradar.evidence;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.Instant;

@Document(collection = "extracted_facts")
public class ExtractedFact {
    @Id
    private String id;

    @Field("evidence_id")
    private String evidenceId;

    @Field("case_id")
    private String caseId;

    @Field("field_name")
    private String fieldName; // BRAND, MODEL_NUMBER, SERIAL_NUMBER, PURCHASE_DATE, MFG_DATE, VOLTAGE

    @Field("raw_value")
    private String rawValue;

    @Field("normalized_value")
    private String normalizedValue;

    private double confidence;

    @Field("human_verified")
    private boolean humanVerified = false; // Technicians MUST verify before rule ingestion

    @Field("verified_by")
    private String verifiedBy;

    @Field("verified_at")
    private Instant verifiedAt;

    @Field("bounding_box")
    private String boundingBox;

    public ExtractedFact() {}

    public ExtractedFact(String evidenceId, String caseId, String fieldName, String rawValue, String normalizedValue, double confidence) {
        this.evidenceId = evidenceId;
        this.caseId = caseId;
        this.fieldName = fieldName;
        this.rawValue = rawValue;
        this.normalizedValue = normalizedValue;
        this.confidence = confidence;
        this.humanVerified = false;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getEvidenceId() { return evidenceId; }
    public void setEvidenceId(String evidenceId) { this.evidenceId = evidenceId; }

    public String getCaseId() { return caseId; }
    public void setCaseId(String caseId) { this.caseId = caseId; }

    public String getFieldName() { return fieldName; }
    public void setFieldName(String fieldName) { this.fieldName = fieldName; }

    public String getRawValue() { return rawValue; }
    public void setRawValue(String rawValue) { this.rawValue = rawValue; }

    public String getNormalizedValue() { return normalizedValue; }
    public void setNormalizedValue(String normalizedValue) { this.normalizedValue = normalizedValue; }

    public double getConfidence() { return confidence; }
    public void setConfidence(double confidence) { this.confidence = confidence; }

    public boolean isHumanVerified() { return humanVerified; }
    public void setHumanVerified(boolean humanVerified) { this.humanVerified = humanVerified; }

    public String getVerifiedBy() { return verifiedBy; }
    public void setVerifiedBy(String verifiedBy) { this.verifiedBy = verifiedBy; }

    public Instant getVerifiedAt() { return verifiedAt; }
    public void setVerifiedAt(Instant verifiedAt) { this.verifiedAt = verifiedAt; }

    public String getBoundingBox() { return boundingBox; }
    public void setBoundingBox(String boundingBox) { this.boundingBox = boundingBox; }
}
