import { 
  CaseDocument, 
  EvidenceDocument, 
  ExtractedFact, 
  AssessmentDocument, 
  RecallCheckResult,
  UserProfile,
  AdminKpis,
  RuleDocument,
  RecallNotice,
  AuditEvent
} from '../lib/types';
import { db } from '../lib/db';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081';

export const PRESET_USERS: UserProfile[] = [
  {
    id: 'usr-admin-01',
    name: 'Priya Deshmukh',
    role: 'ADMIN',
    title: 'Shop Owner & Service Director',
    location: 'Bengaluru HQ (Full Access)'
  },
  {
    id: 'usr-tech-01',
    name: 'Rajesh Sharma',
    role: 'TECHNICIAN',
    title: 'Senior Field Technician',
    location: 'Bengaluru South (Field Only)'
  },
  {
    id: 'usr-tech-02',
    name: 'Mohammed Farooq',
    role: 'TECHNICIAN',
    title: 'Field Appliance Specialist',
    location: 'Noida / NCR (Field Only)'
  }
];

let currentUser: UserProfile = (() => {
  try {
    const stored = localStorage.getItem('wr_current_user');
    if (stored) return JSON.parse(stored);
  } catch (e) {}
  return PRESET_USERS[0];
})();

export function getCurrentUser(): UserProfile {
  return currentUser;
}

export function setCurrentUser(user: UserProfile) {
  currentUser = user;
  localStorage.setItem('wr_current_user', JSON.stringify(user));
}

export function getAuthHeaders(): Record<string, string> {
  return {
    'X-Org-Id': 'org-demo',
    'X-User-Role': currentUser.role,
    'X-User-Name': currentUser.name
  };
}

export async function fetchCases(): Promise<CaseDocument[]> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases`, {
      headers: getAuthHeaders()
    });
    if (res.ok) {
      const cases: CaseDocument[] = await res.json();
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
  const all = cached.map(c => c.data);
  if (currentUser.role === 'TECHNICIAN') {
    return all.filter(c => c.technicianName?.toLowerCase() === currentUser.name.toLowerCase());
  }
  return all;
}

export async function fetchCase(id: string): Promise<CaseDocument | null> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases/${id}`, {
      headers: getAuthHeaders()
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
  const caseToSubmit = {
    ...doc,
    technicianName: doc.technicianName || currentUser.name
  };

  try {
    const res = await fetch(`${API_BASE}/api/v1/cases`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify(caseToSubmit)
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

  const localId = 'CASE-OFFLINE-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  const localCase: CaseDocument = {
    id: localId,
    organizationId: 'org-demo',
    caseNumber: 'WR-OFFLINE-' + Math.floor(1000 + Math.random() * 9000),
    status: 'OPEN',
    technicianName: caseToSubmit.technicianName,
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
    headers: {
      'X-Org-Id': 'org-demo',
      'X-User-Role': currentUser.role,
      'X-User-Name': currentUser.name
    },
    body: formData
  });

  if (!res.ok) {
    throw new Error('Failed to upload evidence');
  }
  return await res.json();
}

export async function fetchEvidence(caseId: string): Promise<EvidenceDocument[]> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/evidence`, {
      headers: getAuthHeaders()
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Could not fetch evidence list from network', err);
  }
  return [];
}

export async function fetchFacts(caseId: string): Promise<ExtractedFact[]> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/facts`, {
      headers: getAuthHeaders()
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Could not fetch facts from network', err);
  }
  return [];
}

export async function confirmFact(factId: string, value: string, technicianName: string): Promise<ExtractedFact> {
  const res = await fetch(`${API_BASE}/api/v1/facts/${factId}/confirm`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify({ value, technicianName })
  });
  if (!res.ok) throw new Error('Failed to confirm fact');
  return await res.json();
}

export async function runAssessment(caseId: string): Promise<AssessmentDocument> {
  const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/assessments`, {
    method: 'POST',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Assessment failed');
  return await res.json();
}

export async function fetchLatestAssessment(caseId: string): Promise<AssessmentDocument | null> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/assessments/latest`, {
      headers: getAuthHeaders()
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Assessment not found or network offline', err);
  }
  return null;
}

export async function runRecallCheck(caseId: string): Promise<RecallCheckResult> {
  const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/recall-checks`, {
    method: 'POST',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Recall check failed');
  return await res.json();
}

export async function fetchLatestRecallCheck(caseId: string): Promise<RecallCheckResult | null> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/recall-checks/latest`, {
      headers: getAuthHeaders()
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Recall check not found', err);
  }
  return null;
}

export function getReportDownloadUrl(caseId: string): string {
  return `${API_BASE}/api/v1/cases/${caseId}/report`;
}

// ==========================================
// ADMIN PORTAL API CLIENT
// ==========================================

export async function fetchAdminKpis(): Promise<AdminKpis> {
  const res = await fetch(`${API_BASE}/api/v1/admin/kpis`, {
    headers: getAuthHeaders()
  });
  if (!res.ok) {
    throw new Error(res.status === 403 ? 'FORBIDDEN: Admin privileges required' : 'Failed to fetch KPIs');
  }
  return await res.json();
}

export async function fetchAdminCases(technician?: string): Promise<CaseDocument[]> {
  const query = technician && technician !== 'ALL' ? `?technician=${encodeURIComponent(technician)}` : '';
  const res = await fetch(`${API_BASE}/api/v1/admin/cases${query}`, {
    headers: getAuthHeaders()
  });
  if (!res.ok) {
    throw new Error(res.status === 403 ? 'FORBIDDEN: Admin privileges required' : 'Failed to fetch admin cases');
  }
  return await res.json();
}

export async function adminOverrideCase(caseId: string, updates: Partial<CaseDocument>, reason: string): Promise<CaseDocument> {
  const query = `?reason=${encodeURIComponent(reason)}`;
  const res = await fetch(`${API_BASE}/api/v1/admin/cases/${caseId}/override${query}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(updates)
  });
  if (!res.ok) {
    throw new Error('Failed to override case');
  }
  return await res.json();
}

export async function fetchAdminRules(): Promise<RuleDocument[]> {
  const res = await fetch(`${API_BASE}/api/v1/admin/rules`, {
    headers: getAuthHeaders()
  });
  if (!res.ok) {
    throw new Error('Failed to fetch rules');
  }
  return await res.json();
}

export async function createAdminRule(rule: Partial<RuleDocument>): Promise<RuleDocument> {
  const res = await fetch(`${API_BASE}/api/v1/admin/rules`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(rule)
  });
  if (!res.ok) {
    throw new Error('Failed to create rule');
  }
  return await res.json();
}

export async function deleteAdminRule(id: string): Promise<boolean> {
  const res = await fetch(`${API_BASE}/api/v1/admin/rules/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  return res.ok;
}

export async function fetchAdminRecalls(): Promise<RecallNotice[]> {
  const res = await fetch(`${API_BASE}/api/v1/admin/recalls`, {
    headers: getAuthHeaders()
  });
  if (!res.ok) {
    throw new Error('Failed to fetch recalls');
  }
  return await res.json();
}

export async function createAdminRecall(notice: Partial<RecallNotice>): Promise<RecallNotice> {
  const res = await fetch(`${API_BASE}/api/v1/admin/recalls`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(notice)
  });
  if (!res.ok) {
    throw new Error('Failed to create recall notice');
  }
  return await res.json();
}

export async function deleteAdminRecall(id: string): Promise<boolean> {
  const res = await fetch(`${API_BASE}/api/v1/admin/recalls/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  return res.ok;
}

export async function fetchAdminAudit(): Promise<AuditEvent[]> {
  const res = await fetch(`${API_BASE}/api/v1/admin/audit`, {
    headers: getAuthHeaders()
  });
  if (!res.ok) {
    throw new Error('Failed to fetch audit log');
  }
  return await res.json();
}
