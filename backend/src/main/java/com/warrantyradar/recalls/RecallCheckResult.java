package com.warrantyradar.recalls;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

public class RecallCheckResult {
    private String caseId;
    private RecallCheckStatus status;
    private String disclaimer;
    private List<RecallNoticeDocument> matchedNotices = new ArrayList<>();
    private List<String> sourcesChecked = new ArrayList<>();
    private Instant lastCheckedAt;
    private String coverageLimitations;
    private String auditNote;

    public RecallCheckResult() {}

    public String getCaseId() { return caseId; }
    public void setCaseId(String caseId) { this.caseId = caseId; }

    public RecallCheckStatus getStatus() { return status; }
    public void setStatus(RecallCheckStatus status) { this.status = status; }

    public String getDisclaimer() { return disclaimer; }
    public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }

    public List<RecallNoticeDocument> getMatchedNotices() { return matchedNotices; }
    public void setMatchedNotices(List<RecallNoticeDocument> matchedNotices) { this.matchedNotices = matchedNotices; }

    public List<String> getSourcesChecked() { return sourcesChecked; }
    public void setSourcesChecked(List<String> sourcesChecked) { this.sourcesChecked = sourcesChecked; }

    public Instant getLastCheckedAt() { return lastCheckedAt; }
    public void setLastCheckedAt(Instant lastCheckedAt) { this.lastCheckedAt = lastCheckedAt; }

    public String getCoverageLimitations() { return coverageLimitations; }
    public void setCoverageLimitations(String coverageLimitations) { this.coverageLimitations = coverageLimitations; }

    public String getAuditNote() { return auditNote; }
    public void setAuditNote(String auditNote) { this.auditNote = auditNote; }
}
