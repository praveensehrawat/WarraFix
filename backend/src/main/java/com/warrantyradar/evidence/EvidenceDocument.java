package com.warrantyradar.evidence;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.Instant;

@Document(collection = "evidence")
public class EvidenceDocument {
    @Id
    private String id;

    @Field("case_id")
    private String caseId;

    @Field("organization_id")
    private String organizationId = "org-demo";

    @Field("file_name")
    private String fileName;

    @Field("file_type")
    private String fileType; // image/jpeg, image/png, application/pdf

    @Field("evidence_type")
    private String evidenceType; // LABEL_PHOTO, INVOICE, WARRANTY_CARD, DAMAGE_PHOTO

    @Field("file_size")
    private long fileSize;

    private String checksum; // SHA-256 for cryptographic evidence chain

    @Field("storage_path")
    private String storagePath;

    @Field("uploaded_at")
    private Instant uploadedAt;

    public EvidenceDocument() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCaseId() { return caseId; }
    public void setCaseId(String caseId) { this.caseId = caseId; }

    public String getOrganizationId() { return organizationId; }
    public void setOrganizationId(String organizationId) { this.organizationId = organizationId; }

    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }

    public String getFileType() { return fileType; }
    public void setFileType(String fileType) { this.fileType = fileType; }

    public String getEvidenceType() { return evidenceType; }
    public void setEvidenceType(String evidenceType) { this.evidenceType = evidenceType; }

    public long getFileSize() { return fileSize; }
    public void setFileSize(long fileSize) { this.fileSize = fileSize; }

    public String getChecksum() { return checksum; }
    public void setChecksum(String checksum) { this.checksum = checksum; }

    public String getStoragePath() { return storagePath; }
    public void setStoragePath(String storagePath) { this.storagePath = storagePath; }

    public Instant getUploadedAt() { return uploadedAt; }
    public void setUploadedAt(Instant uploadedAt) { this.uploadedAt = uploadedAt; }
}
