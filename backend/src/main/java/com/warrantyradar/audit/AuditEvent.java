package com.warrantyradar.audit;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.Instant;
import java.util.Map;

@Document(collection = "audit_events")
public class AuditEvent {
    @Id
    private String id;

    @Field("case_id")
    private String caseId;

    @Field("organization_id")
    private String organizationId;

    @Field("event_type")
    private String eventType; // CASE_CREATED, EVIDENCE_UPLOADED, FACT_EXTRACTED, FACT_VERIFIED, RULE_EVALUATED, RECALL_CHECKED, REPORT_GENERATED

    private String actor;
    private String description;
    private Map<String, Object> metadata;
    private Instant timestamp;

    public AuditEvent() {}

    public AuditEvent(String caseId, String organizationId, String eventType, String actor, String description, Map<String, Object> metadata) {
        this.caseId = caseId;
        this.organizationId = organizationId;
        this.eventType = eventType;
        this.actor = actor;
        this.description = description;
        this.metadata = metadata;
        this.timestamp = Instant.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCaseId() { return caseId; }
    public void setCaseId(String caseId) { this.caseId = caseId; }

    public String getOrganizationId() { return organizationId; }
    public void setOrganizationId(String organizationId) { this.organizationId = organizationId; }

    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }

    public String getActor() { return actor; }
    public void setActor(String actor) { this.actor = actor; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Map<String, Object> getMetadata() { return metadata; }
    public void setMetadata(Map<String, Object> metadata) { this.metadata = metadata; }

    public Instant getTimestamp() { return timestamp; }
    public void setTimestamp(Instant timestamp) { this.timestamp = timestamp; }
}
