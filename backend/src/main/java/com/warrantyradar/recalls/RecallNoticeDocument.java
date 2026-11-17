package com.warrantyradar.recalls;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "recall_notices")
public class RecallNoticeDocument {
    @Id
    private String id;

    @Field("notice_id")
    private String noticeId;

    private String brand;
    private String market = "IN";

    @Field("notice_type")
    private String noticeType; // VOLUNTARY_SAFETY_CAMPAIGN, SAFETY_ADVISORY, FIELD_MODIFICATION

    private String severity; // HIGH_RISK_FIRE_OR_SMOKE, MEDIUM_VIBRATION_HAZARD, ELECTRICAL_GROUND_INSPECTION
    private String title;

    @Field("affected_models")
    private List<String> affectedModels = new ArrayList<>();

    @Field("model_family_prefix")
    private String modelFamilyPrefix;

    @Field("serial_number_ranges")
    private List<String> serialNumberRanges = new ArrayList<>();

    private String description;

    @Field("recommended_action")
    private String recommendedAction;

    @Field("official_source_url")
    private String officialSourceUrl;

    @Field("source_name")
    private String sourceName;

    @Field("published_at")
    private Instant publishedAt;

    @Field("last_verified_at")
    private Instant lastVerifiedAt;

    public RecallNoticeDocument() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getNoticeId() { return noticeId; }
    public void setNoticeId(String noticeId) { this.noticeId = noticeId; }

    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }

    public String getMarket() { return market; }
    public void setMarket(String market) { this.market = market; }

    public String getNoticeType() { return noticeType; }
    public void setNoticeType(String noticeType) { this.noticeType = noticeType; }

    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public List<String> getAffectedModels() { return affectedModels; }
    public void setAffectedModels(List<String> affectedModels) { this.affectedModels = affectedModels; }

    public String getModelFamilyPrefix() { return modelFamilyPrefix; }
    public void setModelFamilyPrefix(String modelFamilyPrefix) { this.modelFamilyPrefix = modelFamilyPrefix; }

    public List<String> getSerialNumberRanges() { return serialNumberRanges; }
    public void setSerialNumberRanges(List<String> serialNumberRanges) { this.serialNumberRanges = serialNumberRanges; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getRecommendedAction() { return recommendedAction; }
    public void setRecommendedAction(String recommendedAction) { this.recommendedAction = recommendedAction; }

    public String getOfficialSourceUrl() { return officialSourceUrl; }
    public void setOfficialSourceUrl(String officialSourceUrl) { this.officialSourceUrl = officialSourceUrl; }

    public String getSourceName() { return sourceName; }
    public void setSourceName(String sourceName) { this.sourceName = sourceName; }

    public Instant getPublishedAt() { return publishedAt; }
    public void setPublishedAt(Instant publishedAt) { this.publishedAt = publishedAt; }

    public Instant getLastVerifiedAt() { return lastVerifiedAt; }
    public void setLastVerifiedAt(Instant lastVerifiedAt) { this.lastVerifiedAt = lastVerifiedAt; }
}
