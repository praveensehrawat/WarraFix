import Dexie, { Table } from 'dexie';
import {
  AssessmentDocument,
  AuditEvent,
  CaseDocument,
  EvidenceDocument,
  ExtractedFact,
  RecallCheckResult,
  RecallNotice,
  RuleDocument
} from './types';

export interface CachedCase {
  id: string;
  caseNumber: string;
  brand: string;
  model: string;
  status: string;
  customerName: string;
  synced: boolean;
  lastModified: number;
  data: CaseDocument;
}

export interface CachedFact {
  id: string;
  caseId: string;
  fieldName: string;
  value: string;
  verified: boolean;
  data: ExtractedFact;
}

export interface OfflineAction {
  id?: number;
  action: 'CREATE_CASE' | 'VERIFY_FACT' | 'RUN_ASSESSMENT' | 'RUN_RECALL' | 'UPLOAD_EVIDENCE' | 'ADMIN_OVERRIDE';
  caseId: string;
  payload: unknown;
  createdAt: number;
}

export class WarraFixDB extends Dexie {
  cases!: Table<CachedCase, string>;
  facts!: Table<CachedFact, string>;
  evidence!: Table<EvidenceDocument, string>;
  assessments!: Table<AssessmentDocument, string>;
  recallChecks!: Table<RecallCheckResult, string>;
  rules!: Table<RuleDocument, string>;
  recalls!: Table<RecallNotice, string>;
  auditLogs!: Table<AuditEvent, string>;
  offlineQueue!: Table<OfflineAction, number>;

  constructor() {
    super('WarraFixDB');
    this.version(1).stores({
      cases: 'id, caseNumber, brand, model, status, synced, lastModified',
      facts: 'id, caseId, fieldName, verified',
      offlineQueue: '++id, action, caseId, createdAt'
    });
    this.version(2).stores({
      cases: 'id, caseNumber, brand, model, status, synced, lastModified',
      facts: 'id, caseId, fieldName, verified',
      evidence: 'id, caseId, evidenceType, uploadedAt',
      assessments: 'caseId, id, evaluatedAt',
      recallChecks: 'caseId, lastCheckedAt',
      rules: 'id, brand, productCategory, component',
      recalls: 'noticeId, brand, severity',
      auditLogs: 'id, caseId, eventType, timestamp',
      offlineQueue: '++id, action, caseId, createdAt'
    });
  }
}

export const db = new WarraFixDB();
