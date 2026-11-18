import { CaseDocument, EvidenceDocument, ExtractedFact, AssessmentDocument, RecallCheckResult } from '../lib/types';
import { db } from '../lib/db';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081';

export async function fetchCases(): Promise<CaseDocument[]> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases`, {
      headers: { 'X-Org-Id': 'org-demo' }
    });
    if (res.ok) {
      const cases: CaseDocument[] = await res.json();
      // Sync into Dexie IndexedDB
      for (const c of cases) {
        await db.cases.put({
          id: c.id,
          caseNumber: c.caseNumber || c.id,
          brand: c.device?.brand || 'Unknown',
          model: c.device?.modelNormalized || c.device?.modelRaw || 'Unknown',
          status: c.status,
          customerName: c.customerName || 'Customer',
          synced: true,
          lastModified: Date.now(),
          data: c
        });
      }
      return cases;
    }
  } catch (err) {
    console.warn('Network offline or backend unreachable. Reading from IndexedDB cache.', err);
  }

  // Offline fallback from IndexedDB
  const cached = await db.cases.toArray();
  return cached.map(c => c.data);
}

export async function fetchCase(id: string): Promise<CaseDocument | null> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases/${id}`, {
      headers: { 'X-Org-Id': 'org-demo' }
    });
    if (res.ok) {
      const c = await res.json();
      return c;
    }
  } catch (err) {
    console.warn('Backend unreachable. Reading case from IndexedDB.', err);
  }
  const cached = await db.cases.get(id);
  return cached ? cached.data : null;
}

export async function createCase(doc: Partial<CaseDocument>): Promise<CaseDocument> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Org-Id': 'org-demo'
      },
      body: JSON.stringify(doc)
    });
    if (res.ok) {
      const created = await res.json();
      await db.cases.put({
        id: created.id,
        caseNumber: created.caseNumber || created.id,
        brand: created.device?.brand || 'Unknown',
        model: created.device?.modelNormalized || created.device?.modelRaw || 'Unknown',
        status: created.status,
        customerName: created.customerName || 'Customer',
        synced: true,
        lastModified: Date.now(),
        data: created
      });
      return created;
    }
  } catch (err) {
    console.warn('Network offline. Queuing case locally in IndexedDB.', err);
  }

  // Create locally in IndexedDB
  const localId = 'CASE-OFFLINE-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  const localCase: CaseDocument = {
    id: localId,
    organizationId: 'org-demo',
    caseNumber: 'WR-OFFLINE-' + Math.floor(1000 + Math.random() * 9000),
    status: 'OPEN',
    technicianName: doc.technicianName || 'Offline Tech',
    customerName: doc.customerName || 'Walk-in Customer',
    customerPhone: doc.customerPhone,
    serviceLocation: doc.serviceLocation,
    issueSummary: doc.issueSummary,
    device: doc.device,
    openedAt: new Date().toISOString()
  };

  await db.cases.put({
    id: localId,
    caseNumber: localCase.caseNumber!,
    brand: localCase.device?.brand || 'Unknown',
    model: localCase.device?.modelNormalized || localCase.device?.modelRaw || 'Unknown',
    status: 'OPEN',
    customerName: localCase.customerName!,
    synced: false,
    lastModified: Date.now(),
    data: localCase
  });

  await db.offlineQueue.add({
    action: 'CREATE_CASE',
    caseId: localId,
    payload: localCase,
    createdAt: Date.now()
  });

  return localCase;
}

export async function uploadEvidence(caseId: string, file: File, evidenceType: string = 'LABEL_PHOTO'): Promise<EvidenceDocument> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('evidenceType', evidenceType);

  const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/evidence`, {
    method: 'POST',
    headers: { 'X-Org-Id': 'org-demo' },
    body: formData
  });

  if (!res.ok) {
    throw new Error('Failed to upload evidence');
  }
  return await res.json();
}

export async function fetchEvidence(caseId: string): Promise<EvidenceDocument[]> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/evidence`);
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Could not fetch evidence list from network', err);
  }
  return [];
}

export async function fetchFacts(caseId: string): Promise<ExtractedFact[]> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/facts`);
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Could not fetch facts from network', err);
  }
  return [];
}

export async function confirmFact(factId: string, value: string, technicianName: string): Promise<ExtractedFact> {
  const res = await fetch(`${API_BASE}/api/v1/facts/${factId}/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ value, technicianName })
  });
  if (!res.ok) throw new Error('Failed to confirm fact');
  return await res.json();
}

export async function runAssessment(caseId: string): Promise<AssessmentDocument> {
  const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/assessments`, {
    method: 'POST',
    headers: { 'X-Org-Id': 'org-demo' }
  });
  if (!res.ok) throw new Error('Assessment failed');
  return await res.json();
}

export async function fetchLatestAssessment(caseId: string): Promise<AssessmentDocument | null> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/assessments/latest`);
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Assessment not found or network offline', err);
  }
  return null;
}

export async function runRecallCheck(caseId: string): Promise<RecallCheckResult> {
  const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/recall-checks`, {
    method: 'POST',
    headers: { 'X-Org-Id': 'org-demo' }
  });
  if (!res.ok) throw new Error('Recall check failed');
  return await res.json();
}

export async function fetchLatestRecallCheck(caseId: string): Promise<RecallCheckResult | null> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/recall-checks/latest`);
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Recall check not found', err);
  }
  return null;
}

export function getReportDownloadUrl(caseId: string): string {
  return `${API_BASE}/api/v1/cases/${caseId}/report`;
}
