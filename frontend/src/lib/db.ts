import Dexie, { Table } from 'dexie';
import { CaseDocument, EvidenceDocument, ExtractedFact } from './types';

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
  action: 'CREATE_CASE' | 'VERIFY_FACT' | 'RUN_ASSESSMENT' | 'RUN_RECALL';
  caseId: string;
  payload: any;
  createdAt: number;
}

export class WarrantyRadarDB extends Dexie {
  cases!: Table<CachedCase, string>;
  facts!: Table<CachedFact, string>;
  offlineQueue!: Table<OfflineAction, number>;

  constructor() {
    super('WarrantyRadarDB');
    this.version(1).stores({
      cases: 'id, caseNumber, brand, model, status, synced, lastModified',
      facts: 'id, caseId, fieldName, verified',
      offlineQueue: '++id, action, caseId, createdAt'
    });
  }
}

export const db = new WarrantyRadarDB();
