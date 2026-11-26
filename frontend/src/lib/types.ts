export interface DeviceIdentity {
  brand?: string;
  category?: string;
  modelRaw?: string;
  modelNormalized?: string;
  serialRaw?: string;
  purchaseDate?: string;
  market?: string;
  failureComponent?: string;
}

export interface CaseDocument {
  id: string;
  organizationId: string;
  caseNumber?: string;
  createdBy?: string;
  technicianName?: string;
  customerName?: string;
  customerPhone?: string;
  serviceLocation?: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'WAITING_EVIDENCE' | 'ASSESSED' | 'OVERRIDDEN' | 'CLOSED';
  issueSummary?: string;
  device?: DeviceIdentity;
  evidenceIds?: string[];
  openedAt?: string;
  updatedAt?: string;
  closedAt?: string;
}

export interface EvidenceDocument {
  id: string;
  caseId: string;
  organizationId: string;
  fileName: string;
  fileType: string;
  evidenceType: string;
  fileSize: number;
  checksum: string;
  uploadedAt: string;
}

export interface ExtractedFact {
  id: string;
  evidenceId: string;
  caseId: string;
  fieldName: string;
  rawValue: string;
  normalizedValue: string;
  confidence: number;
  humanVerified: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
  boundingBox?: string;
}

export type AssessmentResultStatus =
  | 'SUPPORTED_BY_EVIDENCE'
  | 'POTENTIAL_COVERAGE'
  | 'NOT_SUPPORTED_BY_KNOWN_RULE'
  | 'UNABLE_TO_DETERMINE'
  | 'SOURCE_REVIEW_REQUIRED';

export interface AssessmentItem {
  ruleId: string;
  component: string;
  coverageType: string;
  status: AssessmentResultStatus;
  reason: string;
  clauseRef?: string;
  sourceUrl?: string;
  durationMonths: number;
}

export interface AssessmentDocument {
  id: string;
  caseId: string;
  organizationId: string;
  resultStatus: AssessmentResultStatus;
  summary: string;
  assessmentItems: AssessmentItem[];
  whatWeKnow: string[];
  whatWeDontKnow: string[];
  whatToAskNext: string[];
  evaluatedAt: string;
  evaluatedBy?: string;
}

export type RecallCheckStatus =
  | 'EXACT_IDENTIFIER_MATCH'
  | 'MODEL_FAMILY_CANDIDATE'
  | 'DESCRIPTION_ONLY_CANDIDATE'
  | 'NO_MATCH_IN_CHECKED_SOURCES'
  | 'INSUFFICIENT_IDENTIFIER';

export interface RecallNotice {
  noticeId: string;
  brand: string;
  noticeType: string;
  severity: string;
  title: string;
  affectedModels: string[];
  modelFamilyPrefix?: string;
  description: string;
  recommendedAction: string;
  officialSourceUrl: string;
  sourceName: string;
  publishedAt: string;
}

export interface RecallCheckResult {
  caseId: string;
  status: RecallCheckStatus;
  disclaimer: string;
  matchedNotices: RecallNotice[];
  sourcesChecked: string[];
  lastCheckedAt: string;
  coverageLimitations: string;
  auditNote?: string;
}

export type UserRole = 'ADMIN' | 'TECHNICIAN';

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  title: string;
  location: string;
  territory?: string;
}

export interface AdminKpis {
  totalCases: number;
  openCases: number;
  assessedCases: number;
  overriddenCases: number;
  closedCases: number;
  activeRulesCount: number;
  activeRecallsCount: number;
  activeTechnicians: string[];
  failingComponents: Record<string, number>;
}

export interface RuleDocument {
  id: string;
  ruleId: string;
  brand: string;
  productCategory: string;
  component: string;
  coverageType: string;
  durationMonths: number;
  clauseRef?: string;
  sourceUrl?: string;
  market?: string;
  approvalStatus?: string;
  approvedAt?: string;
}

export interface AuditEvent {
  id: string;
  caseId: string;
  organizationId: string;
  eventType: string;
  actor: string;
  description: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

