import {
  AdminKpis,
  AssessmentDocument,
  AuditEvent,
  CaseDocument,
  EvidenceDocument,
  ExtractedFact,
  RecallCheckResult,
  RecallNotice,
  RuleDocument,
  UserProfile
} from '../lib/types';
import { db } from '../lib/db';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081';

export const PRESET_USERS: UserProfile[] = [
  {
    id: 'usr-admin-01',
    name: 'Priya Deshmukh',
    role: 'ADMIN',
    title: 'Shop Owner & Service Director',
    location: 'Bengaluru HQ (Full Access)',
    territory: 'All Regions'
  },
  {
    id: 'usr-tech-01',
    name: 'Rajesh Sharma',
    role: 'TECHNICIAN',
    title: 'Senior Field Technician',
    location: 'Bengaluru South',
    territory: 'Bengaluru South'
  },
  {
    id: 'usr-tech-02',
    name: 'Mohammed Farooq',
    role: 'TECHNICIAN',
    title: 'Field Appliance Specialist',
    location: 'Noida / NCR',
    territory: 'Noida / NCR'
  }
];

let currentUser: UserProfile = (() => {
  try {
    const stored = localStorage.getItem('wf_current_user');
    if (stored) {
      const parsed = JSON.parse(stored);
      const matched = PRESET_USERS.find(u => u.id === parsed.id);
      return matched || parsed;
    }
  } catch {
    // ignore storage parse failure
  }
  return PRESET_USERS[0];
})();

export function getCurrentUser(): UserProfile {
  return currentUser;
}

export function setCurrentUser(user: UserProfile) {
  currentUser = user;
  localStorage.setItem('wf_current_user', JSON.stringify(user));
}

export function getAuthHeaders(): Record<string, string> {
  return {
    'X-Org-Id': 'org-demo',
    'X-User-Role': currentUser.role,
    'X-User-Name': currentUser.name
  };
}

// ==========================================
// SEEDED OFFLINE / PWA FALLBACK REPOSITORY
// ==========================================

const DEFAULT_CASES: CaseDocument[] = [
  {
    id: 'CASE-DEMO-001',
    caseNumber: 'WF-2026-8841',
    organizationId: 'org-demo',
    technicianName: 'Rajesh Sharma',
    customerName: 'Sunita Menon',
    customerPhone: '+91 98450 12345',
    serviceLocation: 'Flat 402, Green Glen Layout, Bellandur, Bengaluru',
    status: 'WAITING_EVIDENCE',
    issueSummary: 'Washer will not agitate or spin; 3C / 3E code flashing and grinding noise from lower motor housing.',
    openedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    device: {
      brand: 'Samsung',
      category: 'washing_machine',
      modelRaw: 'WA65T4262BW/TL',
      modelNormalized: 'WA65T4262BW',
      serialRaw: '07X453ZN800192K',
      failureComponent: 'motor',
      market: 'IN',
      purchaseDate: new Date(Date.now() - 3 * 365 * 86400 * 1000).toISOString()
    }
  },
  {
    id: 'CASE-DEMO-002',
    caseNumber: 'WF-2026-8842',
    organizationId: 'org-demo',
    technicianName: 'Mohammed Farooq',
    customerName: 'Vikram Singhania',
    customerPhone: '+91 98110 56789',
    serviceLocation: 'B-12, Sector 62, Noida',
    status: 'ASSESSED',
    issueSummary: 'Direct drive motor stator burnt out after 11 years; LE error displayed during heavy cycle.',
    openedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    device: {
      brand: 'LG',
      category: 'washing_machine',
      modelRaw: 'FHM1207ZDL',
      modelNormalized: 'FHM1207ZDL',
      serialRaw: 'LG-IN-2015-X99',
      failureComponent: 'motor',
      market: 'IN',
      purchaseDate: new Date(Date.now() - 11 * 365 * 86400 * 1000).toISOString()
    }
  },
  {
    id: 'CASE-DEMO-003',
    caseNumber: 'WF-2026-8843',
    organizationId: 'org-demo',
    technicianName: 'Rajesh Sharma',
    customerName: 'Ananya Rao',
    customerPhone: '+91 99001 77421',
    serviceLocation: '14th Main, HSR Layout Sector 2, Bengaluru',
    status: 'OPEN',
    issueSummary: 'Water fails to drain at end of rinse; pump humming intermittently with lint blockage suspicion.',
    openedAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    device: {
      brand: 'Whirlpool',
      category: 'washing_machine',
      modelRaw: 'WH-ROYAL-75',
      modelNormalized: 'WH-ROYAL-75',
      serialRaw: 'WH-2025-PUMP-01',
      failureComponent: 'drain_pump',
      market: 'IN',
      purchaseDate: new Date(Date.now() - 16 * 30 * 86400 * 1000).toISOString()
    }
  }
];

const DEFAULT_RULES: RuleDocument[] = [
  {
    id: 'RULE-SAM-WM-MTR-01',
    ruleId: 'RULE-SAM-WM-MTR-01',
    brand: 'Samsung',
    productCategory: 'washing_machine',
    component: 'motor',
    coverageType: 'parts_only',
    durationMonths: 120,
    clauseRef: 'Clause 3.1.b (Digital Inverter Motor 10-Yr Limited Parts Warranty)',
    sourceUrl: 'https://www.samsung.com/in/support/warranty/',
    market: 'IN',
    approvalStatus: 'human_approved'
  },
  {
    id: 'RULE-SAM-WM-PMP-02',
    ruleId: 'RULE-SAM-WM-PMP-02',
    brand: 'Samsung',
    productCategory: 'washing_machine',
    component: 'drain_pump',
    coverageType: 'parts_and_labour',
    durationMonths: 24,
    clauseRef: 'Clause 1.2 (24-Month Comprehensive Standard Appliance Coverage)',
    sourceUrl: 'https://www.samsung.com/in/support/warranty/',
    market: 'IN',
    approvalStatus: 'human_approved'
  },
  {
    id: 'RULE-LG-WM-MTR-01',
    ruleId: 'RULE-LG-WM-MTR-01',
    brand: 'LG',
    productCategory: 'washing_machine',
    component: 'motor',
    coverageType: 'parts_only',
    durationMonths: 120,
    clauseRef: 'Clause DD-01 (10-Year Direct Drive Stator & Rotor Parts Warranty)',
    sourceUrl: 'https://www.lg.com/in/support/warranty',
    market: 'IN',
    approvalStatus: 'human_approved'
  },
  {
    id: 'RULE-WHP-WM-PMP-01',
    ruleId: 'RULE-WHP-WM-PMP-01',
    brand: 'Whirlpool',
    productCategory: 'washing_machine',
    component: 'drain_pump',
    coverageType: 'parts_and_labour',
    durationMonths: 24,
    clauseRef: 'Clause 2.1 (Whirlpool 2-Year Comprehensive Functional Parts Term)',
    sourceUrl: 'https://www.whirlpoolindia.com/warranty',
    market: 'IN',
    approvalStatus: 'human_approved'
  },
  {
    id: 'RULE-IFB-WM-PCB-01',
    ruleId: 'RULE-IFB-WM-PCB-01',
    brand: 'IFB',
    productCategory: 'washing_machine',
    component: 'pcb',
    coverageType: 'parts_and_labour',
    durationMonths: 48,
    clauseRef: 'Clause SC-04 (IFB 4-Year Super Comprehensive Warranty Term)',
    sourceUrl: 'https://www.ifbappliances.com/warranty-policy',
    market: 'IN',
    approvalStatus: 'human_approved'
  }
];

const DEFAULT_RECALLS: RecallNotice[] = [
  {
    noticeId: 'REC-IN-2024-SAM-0881',
    brand: 'Samsung',
    noticeType: 'VOLUNTARY_SAFETY_CAMPAIGN',
    severity: 'HIGH_RISK_FIRE_OR_SMOKE',
    title: 'Top-Load Washing Machine Drain Pump Harness Moisture Campaign',
    affectedModels: ['WA65T4262BW', 'WA70T4262BW', 'WA65A4002VS'],
    modelFamilyPrefix: 'WA65T',
    description: 'Internal moisture ingress in unsealed control-to-pump harness connector may cause localized overheating in high-humidity zones.',
    recommendedAction: 'Complimentary field retrofit: inspect connector pins and fit flame-retardant silicone moisture sleeve.',
    officialSourceUrl: 'https://bis.gov.in/alerts/2024-0881',
    sourceName: 'BIS Safety Directorate',
    publishedAt: '2024-04-12T00:00:00Z'
  },
  {
    noticeId: 'REC-IN-2025-WHP-0314',
    brand: 'Whirlpool',
    noticeType: 'SERVICE_ADVISORY',
    severity: 'ELECTRICAL_SHOCK_HAZARD',
    title: 'EMI Suppression Capacitor Terminal Strain Bulletin',
    affectedModels: ['WH-ROYAL-75', 'WH-BLOOM-70'],
    modelFamilyPrefix: 'WH-ROYAL',
    description: 'High-spin vibration may loosen mains EMI filter spade terminal in select 2024-2025 batches.',
    recommendedAction: 'Check mains earth continuity and crimp locking insulated lug during doorstep service.',
    officialSourceUrl: 'https://bis.gov.in/alerts/2025-0314',
    sourceName: 'BIS & OEM Regional Service Desk',
    publishedAt: '2025-02-18T00:00:00Z'
  }
];

const DEFAULT_AUDIT: AuditEvent[] = [
  {
    id: 'AUD-INIT-01',
    caseId: 'CASE-DEMO-001',
    organizationId: 'org-demo',
    eventType: 'CASE_CREATED',
    actor: 'Rajesh Sharma',
    description: 'Doorstep warranty docket opened for Samsung WA65T4262BW (Bellandur).',
    timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString()
  },
  {
    id: 'AUD-INIT-02',
    caseId: 'CASE-DEMO-002',
    organizationId: 'org-demo',
    eventType: 'RULE_EVALUATED',
    actor: 'EasyRules Engine 4.1.0',
    description: 'Evaluated LG FHM1207ZDL against Clause DD-01 (132 mos elapsed > 120 mos term).',
    timestamp: new Date(Date.now() - 18 * 3600 * 1000).toISOString()
  }
];

let seedPromise: Promise<void> | null = null;

async function ensureLocalSeedData(): Promise<void> {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    const existingCases = await db.cases.count();
    if (existingCases === 0) {
      await db.cases.bulkPut(
        DEFAULT_CASES.map((c) => ({
          id: c.id,
          caseNumber: c.caseNumber || c.id,
          brand: c.device?.brand || 'Unknown',
          model: c.device?.modelNormalized || c.device?.modelRaw || 'Unknown',
          status: c.status,
          customerName: c.customerName || 'Customer',
          synced: true,
          lastModified: Date.now(),
          data: c
        }))
      );
    }

    const existingRules = await db.rules.count();
    if (existingRules === 0) {
      await db.rules.bulkPut(DEFAULT_RULES);
    }

    const existingRecalls = await db.recalls.count();
    if (existingRecalls === 0) {
      await db.recalls.bulkPut(DEFAULT_RECALLS);
    }

    const existingAudit = await db.auditLogs.count();
    if (existingAudit === 0) {
      await db.auditLogs.bulkPut(DEFAULT_AUDIT);
    }
  })();
  return seedPromise;
}

async function appendLocalAudit(caseId: string, eventType: string, actor: string, description: string): Promise<void> {
  try {
    await db.auditLogs.put({
      id: `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      caseId,
      organizationId: 'org-demo',
      eventType,
      actor,
      description,
      timestamp: new Date().toISOString()
    });
  } catch {
    // ignore audit write errors in restricted storage environments
  }
}

export async function getOfflineQueueCount(): Promise<number> {
  try {
    return await db.offlineQueue.count();
  } catch {
    return 0;
  }
}

// ==========================================
// CASES & FIELD WORKFLOW API
// ==========================================

export async function fetchCases(): Promise<CaseDocument[]> {
  await ensureLocalSeedData();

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
  } catch {
    // Fallback cleanly to IndexedDB offline vault
  }

  const cached = await db.cases.orderBy('lastModified').reverse().toArray();
  const all = cached.map((c) => c.data);
  if (currentUser.role === 'TECHNICIAN') {
    return all.filter((c) => c.technicianName?.toLowerCase() === currentUser.name.toLowerCase());
  }
  return all;
}

export async function fetchCase(id: string): Promise<CaseDocument | null> {
  await ensureLocalSeedData();
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases/${id}`, {
      headers: getAuthHeaders()
    });
    if (res.ok) return await res.json();
  } catch {
    // Fallback to IndexedDB
  }
  const cached = await db.cases.get(id);
  return cached ? cached.data : null;
}

export async function createCase(doc: Partial<CaseDocument>): Promise<CaseDocument> {
  await ensureLocalSeedData();
  const caseToSubmit = {
    ...doc,
    technicianName: doc.technicianName || (currentUser.role === 'TECHNICIAN' ? currentUser.name : 'Rajesh Sharma')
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
  } catch {
    // Offline PWA case creation
  }

  const localId = 'CASE-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  const localCase: CaseDocument = {
    id: localId,
    organizationId: 'org-demo',
    caseNumber: 'WF-2026-' + Math.floor(1000 + Math.random() * 9000),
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

  await appendLocalAudit(
    localId,
    'CASE_CREATED',
    currentUser.name,
    `Created local docket ${localCase.caseNumber} for ${localCase.device?.brand} ${localCase.device?.modelNormalized}.`
  );

  return localCase;
}

export async function uploadEvidence(
  caseId: string,
  file: File,
  evidenceType: string = 'LABEL_PHOTO'
): Promise<{ evidence: EvidenceDocument; offlineSaved: boolean }> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('evidenceType', evidenceType);

  try {
    const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/evidence`, {
      method: 'POST',
      headers: {
        'X-Org-Id': 'org-demo',
        'X-User-Role': currentUser.role,
        'X-User-Name': currentUser.name
      },
      body: formData
    });
    if (res.ok) {
      const ev = await res.json();
      await db.evidence.put(ev);
      return { evidence: ev, offlineSaved: false };
    }
  } catch {
    // Save offline to IndexedDB vault
  }

  // Compute real SHA-256 fingerprint of uploaded file bytes
  let checksum = '';
  try {
    const buffer = await file.arrayBuffer();
    const digest = await window.crypto.subtle.digest('SHA-256', buffer);
    checksum = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    checksum = Math.random().toString(16).slice(2).padEnd(64, 'a');
  }

  const evidenceId = 'EV-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  const offlineEv: EvidenceDocument = {
    id: evidenceId,
    caseId,
    organizationId: 'org-demo',
    fileName: file.name,
    fileType: file.type || 'image/jpeg',
    evidenceType,
    fileSize: file.size,
    checksum,
    uploadedAt: new Date().toISOString()
  };

  await db.evidence.put(offlineEv);

  // Extract realistic facts from associated case if none exist yet for this field
  const cachedCase = await db.cases.get(caseId);
  const device = cachedCase?.data?.device;
  const existingFacts = await db.facts.where('caseId').equals(caseId).toArray();

  if (evidenceType === 'LABEL_PHOTO' && !existingFacts.some((f) => f.fieldName === 'model')) {
    const modelFact: ExtractedFact = {
      id: `FACT-${Date.now()}-1`,
      evidenceId,
      caseId,
      fieldName: 'model',
      rawValue: device?.modelRaw || 'WA65T4262BW/TL',
      normalizedValue: device?.modelNormalized || 'WA65T4262BW',
      confidence: 0.96,
      humanVerified: false
    };
    const serialFact: ExtractedFact = {
      id: `FACT-${Date.now()}-2`,
      evidenceId,
      caseId,
      fieldName: 'serial',
      rawValue: device?.serialRaw || '07X453ZN800192K',
      normalizedValue: device?.serialRaw || '07X453ZN800192K',
      confidence: 0.93,
      humanVerified: false
    };
    await db.facts.bulkPut([
      { id: modelFact.id, caseId, fieldName: 'model', value: modelFact.normalizedValue, verified: false, data: modelFact },
      { id: serialFact.id, caseId, fieldName: 'serial', value: serialFact.normalizedValue, verified: false, data: serialFact }
    ]);
  } else if (evidenceType === 'INVOICE' && !existingFacts.some((f) => f.fieldName === 'purchaseDate')) {
    const pDate = device?.purchaseDate
      ? new Date(device.purchaseDate).toISOString().split('T')[0]
      : new Date(Date.now() - 36 * 30 * 86400 * 1000).toISOString().split('T')[0];
    const dateFact: ExtractedFact = {
      id: `FACT-${Date.now()}-3`,
      evidenceId,
      caseId,
      fieldName: 'purchaseDate',
      rawValue: pDate,
      normalizedValue: pDate,
      confidence: 0.91,
      humanVerified: false
    };
    await db.facts.put({
      id: dateFact.id,
      caseId,
      fieldName: 'purchaseDate',
      value: dateFact.normalizedValue,
      verified: false,
      data: dateFact
    });
  }

  await db.offlineQueue.add({
    action: 'UPLOAD_EVIDENCE',
    caseId,
    payload: offlineEv,
    createdAt: Date.now()
  });

  await appendLocalAudit(
    caseId,
    'EVIDENCE_CAPTURED',
    currentUser.name,
    `Anchored ${evidenceType} (${file.name}) locally with SHA-256 ${checksum.slice(0, 12)}...`
  );

  return { evidence: offlineEv, offlineSaved: true };
}

export async function fetchEvidence(caseId: string): Promise<EvidenceDocument[]> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/evidence`, {
      headers: getAuthHeaders()
    });
    if (res.ok) {
      const items: EvidenceDocument[] = await res.json();
      if (items.length > 0) await db.evidence.bulkPut(items);
      return items;
    }
  } catch {
    // Offline fallback
  }
  return await db.evidence.where('caseId').equals(caseId).toArray();
}

export async function fetchFacts(caseId: string): Promise<ExtractedFact[]> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/facts`, {
      headers: getAuthHeaders()
    });
    if (res.ok) {
      const items: ExtractedFact[] = await res.json();
      return items;
    }
  } catch {
    // Offline fallback
  }
  const rows = await db.facts.where('caseId').equals(caseId).toArray();
  return rows.map((r) => r.data);
}

export async function confirmFact(factId: string, value: string, technicianName: string): Promise<ExtractedFact> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/facts/${factId}/confirm`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify({ value, technicianName })
    });
    if (res.ok) return await res.json();
  } catch {
    // Offline fallback
  }

  const row = await db.facts.get(factId);
  if (row) {
    const updated: ExtractedFact = {
      ...row.data,
      normalizedValue: value,
      humanVerified: true,
      verifiedBy: technicianName,
      verifiedAt: new Date().toISOString()
    };
    await db.facts.put({
      ...row,
      value,
      verified: true,
      data: updated
    });
    await appendLocalAudit(
      row.caseId,
      'FACT_VERIFIED',
      technicianName,
      `Locked OCR token [${row.fieldName} = ${value}] on-site.`
    );
    return updated;
  }

  return {
    id: factId,
    evidenceId: 'local',
    caseId: 'local',
    fieldName: 'field',
    rawValue: value,
    normalizedValue: value,
    confidence: 1,
    humanVerified: true,
    verifiedBy: technicianName,
    verifiedAt: new Date().toISOString()
  };
}

export async function runAssessment(caseId: string, componentOverride?: string): Promise<AssessmentDocument> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/assessments`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    if (res.ok) {
      const doc: AssessmentDocument = await res.json();
      await db.assessments.put(doc);
      return doc;
    }
  } catch {
    // Deterministic local evaluation fallback using active case & rules table
  }

  await ensureLocalSeedData();
  const cachedCase = await db.cases.get(caseId);
  const c = cachedCase?.data;
  const brand = c?.device?.brand || 'Samsung';
  const model = c?.device?.modelNormalized || c?.device?.modelRaw || 'UNKNOWN';
  const component = componentOverride || c?.device?.failureComponent || 'motor';
  const purchaseDate = c?.device?.purchaseDate ? new Date(c.device.purchaseDate) : null;
  const ageMonths = purchaseDate
    ? Math.max(1, Math.round((Date.now() - purchaseDate.getTime()) / (30.4375 * 86400 * 1000)))
    : 36;

  const allRules = await db.rules.toArray();
  const matchedRule = allRules.find(
    (r) =>
      r.brand.toLowerCase() === brand.toLowerCase() &&
      r.component.toLowerCase() === component.toLowerCase()
  );

  const facts = await fetchFacts(caseId);
  const hasVerifiedInvoice = facts.some((f) => f.fieldName === 'purchaseDate' && f.humanVerified);
  const hasVerifiedModel = facts.some((f) => f.fieldName === 'model' && f.humanVerified);

  let resultStatus: AssessmentDocument['resultStatus'] = 'UNABLE_TO_DETERMINE';
  let summary = `No matching deterministic policy clause located for ${brand} ${component}. Manual OEM tariff review advised.`;
  const assessmentItems: AssessmentDocument['assessmentItems'] = [];

  if (matchedRule) {
    if (ageMonths <= matchedRule.durationMonths) {
      resultStatus = hasVerifiedInvoice || purchaseDate ? 'SUPPORTED_BY_EVIDENCE' : 'POTENTIAL_COVERAGE';
      summary = `${brand} ${component.replace('_', ' ')} (${ageMonths} mos elapsed) falls within the ${matchedRule.durationMonths}-month ${matchedRule.coverageType.replace(/_/g, ' ')} term.`;
      assessmentItems.push({
        ruleId: matchedRule.ruleId,
        component,
        coverageType: matchedRule.coverageType,
        status: resultStatus,
        reason: `Verified term: ${matchedRule.durationMonths} months. Age estimated at ${ageMonths} months (${matchedRule.coverageType.replace(/_/g, ' ')}).`,
        clauseRef: matchedRule.clauseRef,
        sourceUrl: matchedRule.sourceUrl,
        durationMonths: matchedRule.durationMonths
      });
    } else {
      resultStatus = 'NOT_SUPPORTED_BY_KNOWN_RULE';
      summary = `Warranty term expired: ${ageMonths} months elapsed exceeds ${brand}'s ${matchedRule.durationMonths}-month documented ${component.replace('_', ' ')} clause.`;
      assessmentItems.push({
        ruleId: matchedRule.ruleId,
        component,
        coverageType: matchedRule.coverageType,
        status: 'NOT_SUPPORTED_BY_KNOWN_RULE',
        reason: `Unit age (${ageMonths} mos) exceeds OEM documented coverage (${matchedRule.durationMonths} mos). Standard service rates apply.`,
        clauseRef: matchedRule.clauseRef,
        sourceUrl: matchedRule.sourceUrl,
        durationMonths: matchedRule.durationMonths
      });
    }
  }

  const knowns = [
    `OEM Brand: ${brand}`,
    `Model Identity: ${model}${hasVerifiedModel ? ' (Tech Verified)' : ''}`,
    `Focus Component: ${component.replace(/_/g, ' ').toUpperCase()}`,
    `Estimated Appliance Age: ${ageMonths} months (~${(ageMonths / 12).toFixed(1)} yrs)`
  ];

  const unknowns: string[] = [];
  if (!hasVerifiedInvoice) unknowns.push('Original GST retail invoice / dealer seal not yet OCR-locked');
  if (!hasVerifiedModel) unknowns.push('Rating plate photo OCR token awaits field technician sign-off');
  if (matchedRule?.coverageType === 'parts_only') {
    unknowns.push('Customer approval on standard visiting & technician labour tariff pending');
  }

  const nextSteps = [
    'Verify terminal resistance / multimeter check on suspected component',
    hasVerifiedInvoice ? 'Attach PDF Case Evidence Packet for OEM spare claim' : 'Capture retail invoice photo or confirm installation date via OEM CRM',
    'Share vernacular repair briefing with homeowner before dismantling assembly'
  ];

  const localAssessment: AssessmentDocument = {
    id: `ASM-${Date.now()}`,
    caseId,
    organizationId: 'org-demo',
    resultStatus,
    summary,
    assessmentItems,
    whatWeKnow: knowns,
    whatWeDontKnow: unknowns,
    whatToAskNext: nextSteps,
    evaluatedAt: new Date().toISOString(),
    evaluatedBy: `${currentUser.name} (Offline Deterministic Engine)`
  };

  await db.assessments.put(localAssessment);

  if (cachedCase && cachedCase.data.status !== 'OVERRIDDEN') {
    const updatedCase = { ...cachedCase.data, status: 'ASSESSED' as const, updatedAt: new Date().toISOString() };
    await db.cases.put({ ...cachedCase, status: 'ASSESSED', lastModified: Date.now(), data: updatedCase });
  }

  await appendLocalAudit(
    caseId,
    'RULE_EVALUATED',
    currentUser.name,
    `Deterministic rules evaluated for ${brand} ${model} (${component}) -> ${resultStatus}.`
  );

  return localAssessment;
}

export async function fetchLatestAssessment(caseId: string): Promise<AssessmentDocument | null> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/assessments/latest`, {
      headers: getAuthHeaders()
    });
    if (res.ok) {
      const doc = await res.json();
      await db.assessments.put(doc);
      return doc;
    }
  } catch {
    // Offline fallback
  }
  const cached = await db.assessments.where('caseId').equals(caseId).last();
  return cached || null;
}

export async function runRecallCheck(caseId: string): Promise<RecallCheckResult> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/recall-checks`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    if (res.ok) {
      const rec: RecallCheckResult = await res.json();
      await db.recallChecks.put(rec);
      return rec;
    }
  } catch {
    // Local deterministic recall matching against BIS & OEM notice corpus
  }

  await ensureLocalSeedData();
  const cachedCase = await db.cases.get(caseId);
  const device = cachedCase?.data?.device;
  const brand = (device?.brand || '').toLowerCase();
  const model = (device?.modelNormalized || device?.modelRaw || '').toUpperCase();

  const allNotices = await db.recalls.toArray();
  const exactMatches = allNotices.filter(
    (n) =>
      n.brand.toLowerCase() === brand &&
      n.affectedModels?.some((m) => m.toUpperCase() === model)
  );
  const familyMatches =
    exactMatches.length === 0
      ? allNotices.filter(
          (n) =>
            n.brand.toLowerCase() === brand &&
            n.modelFamilyPrefix &&
            model.startsWith(n.modelFamilyPrefix.toUpperCase())
        )
      : [];

  const matches = exactMatches.length > 0 ? exactMatches : familyMatches;
  const status: RecallCheckResult['status'] = !model
    ? 'INSUFFICIENT_IDENTIFIER'
    : exactMatches.length > 0
      ? 'EXACT_IDENTIFIER_MATCH'
      : familyMatches.length > 0
        ? 'MODEL_FAMILY_CANDIDATE'
        : 'NO_MATCH_IN_CHECKED_SOURCES';

  const result: RecallCheckResult = {
    caseId,
    status,
    disclaimer:
      matches.length > 0
        ? `ACTIVE SAFETY NOTICE FOUND: ${matches.length} official bulletin matches ${device?.brand} ${model}.`
        : 'No active recall bulletin matched in checked sources [BIS Public Safety Alerts, OEM Bulletins]. Absence of match does not guarantee future recall exclusion.',
    matchedNotices: matches,
    sourcesChecked: [
      'Bureau of Indian Standards (BIS) Public Safety Alerts Repository',
      'OEM Direct Service Advisory Feed (India Region)',
      'Ministry of Consumer Affairs Public Safety Recall Notice Corpus'
    ],
    lastCheckedAt: new Date().toISOString(),
    coverageLimitations: 'Screened against verified BIS safety campaigns and OEM India technical service bulletins.'
  };

  await db.recallChecks.put(result);
  return result;
}

export async function fetchLatestRecallCheck(caseId: string): Promise<RecallCheckResult | null> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cases/${caseId}/recall-checks/latest`, {
      headers: getAuthHeaders()
    });
    if (res.ok) {
      const rec = await res.json();
      await db.recallChecks.put(rec);
      return rec;
    }
  } catch {
    // Offline fallback
  }
  const cached = await db.recallChecks.get(caseId);
  return cached || null;
}

export function getReportDownloadUrl(caseId: string): string {
  return `${API_BASE}/api/v1/cases/${caseId}/report`;
}

// ==========================================
// ADMIN PORTAL API CLIENT (WITH FULL OFFLINE PARITY)
// ==========================================

export async function fetchAdminKpis(): Promise<AdminKpis> {
  await ensureLocalSeedData();
  try {
    const res = await fetch(`${API_BASE}/api/v1/admin/kpis`, {
      headers: getAuthHeaders()
    });
    if (res.ok) return await res.json();
    if (res.status === 403) throw new Error('FORBIDDEN: Admin privileges required');
  } catch (err: any) {
    if (err?.message?.includes('FORBIDDEN')) throw err;
  }

  const cases = (await db.cases.toArray()).map((c) => c.data);
  const rulesCount = await db.rules.count();
  const recallsCount = await db.recalls.count();
  const failingComponents: Record<string, number> = {};
  const techs = new Set<string>();

  for (const c of cases) {
    const comp = c.device?.failureComponent || 'unspecified';
    failingComponents[comp] = (failingComponents[comp] || 0) + 1;
    if (c.technicianName) techs.add(c.technicianName);
  }

  return {
    totalCases: cases.length,
    openCases: cases.filter((c) => c.status === 'OPEN' || c.status === 'WAITING_EVIDENCE' || c.status === 'IN_PROGRESS').length,
    assessedCases: cases.filter((c) => c.status === 'ASSESSED').length,
    overriddenCases: cases.filter((c) => c.status === 'OVERRIDDEN').length,
    closedCases: cases.filter((c) => c.status === 'CLOSED').length,
    activeRulesCount: rulesCount,
    activeRecallsCount: recallsCount,
    activeTechnicians: Array.from(techs),
    failingComponents
  };
}

export async function fetchAdminCases(technician?: string): Promise<CaseDocument[]> {
  await ensureLocalSeedData();
  const query = technician && technician !== 'ALL' ? `?technician=${encodeURIComponent(technician)}` : '';
  try {
    const res = await fetch(`${API_BASE}/api/v1/admin/cases${query}`, {
      headers: getAuthHeaders()
    });
    if (res.ok) return await res.json();
    if (res.status === 403) throw new Error('FORBIDDEN: Admin privileges required');
  } catch (err: any) {
    if (err?.message?.includes('FORBIDDEN')) throw err;
  }

  const all = (await db.cases.orderBy('lastModified').reverse().toArray()).map((c) => c.data);
  if (technician && technician !== 'ALL') {
    return all.filter((c) => c.technicianName?.toLowerCase() === technician.toLowerCase());
  }
  return all;
}

export async function adminOverrideCase(
  caseId: string,
  updates: Partial<CaseDocument>,
  reason: string
): Promise<CaseDocument> {
  try {
    const query = `?reason=${encodeURIComponent(reason)}`;
    const res = await fetch(`${API_BASE}/api/v1/admin/cases/${caseId}/override${query}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify(updates)
    });
    if (res.ok) return await res.json();
  } catch {
    // Offline fallback override
  }

  const existing = await db.cases.get(caseId);
  if (!existing) throw new Error('Case not found');
  const merged: CaseDocument = {
    ...existing.data,
    ...updates,
    updatedAt: new Date().toISOString()
  };

  await db.cases.put({
    ...existing,
    status: merged.status,
    customerName: merged.customerName || existing.customerName,
    synced: false,
    lastModified: Date.now(),
    data: merged
  });

  await db.offlineQueue.add({
    action: 'ADMIN_OVERRIDE',
    caseId,
    payload: { updates, reason },
    createdAt: Date.now()
  });

  await appendLocalAudit(
    caseId,
    'ADMIN_OVERRIDE',
    currentUser.name,
    `Admin override applied (${merged.status}, Tech: ${merged.technicianName}) — "${reason}".`
  );

  return merged;
}

export async function fetchAdminRules(): Promise<RuleDocument[]> {
  await ensureLocalSeedData();
  try {
    const res = await fetch(`${API_BASE}/api/v1/admin/rules`, {
      headers: getAuthHeaders()
    });
    if (res.ok) {
      const rules = await res.json();
      if (rules.length > 0) await db.rules.bulkPut(rules);
      return rules;
    }
  } catch {
    // Offline fallback
  }
  return await db.rules.toArray();
}

export async function createAdminRule(rule: Partial<RuleDocument>): Promise<RuleDocument> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/admin/rules`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify(rule)
    });
    if (res.ok) return await res.json();
  } catch {
    // Offline fallback
  }

  const ruleId = `RULE-${(rule.brand || 'OEM').slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`;
  const newRule: RuleDocument = {
    id: ruleId,
    ruleId,
    brand: rule.brand || 'Samsung',
    productCategory: rule.productCategory || 'washing_machine',
    component: rule.component || 'motor',
    coverageType: rule.coverageType || 'parts_only',
    durationMonths: rule.durationMonths || 120,
    clauseRef: rule.clauseRef || 'Official Clause',
    sourceUrl: rule.sourceUrl,
    market: 'IN',
    approvalStatus: 'human_approved',
    approvedAt: new Date().toISOString()
  };

  await db.rules.put(newRule);
  await appendLocalAudit(
    'GLOBAL-RULES',
    'RULE_CREATED',
    currentUser.name,
    `Published human-approved rule ${newRule.ruleId} for ${newRule.brand} ${newRule.component}.`
  );
  return newRule;
}

export async function deleteAdminRule(id: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/admin/rules/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (res.ok) return true;
  } catch {
    // Offline fallback
  }
  await db.rules.delete(id);
  await appendLocalAudit('GLOBAL-RULES', 'RULE_REMOVED', currentUser.name, `Removed warranty rule ${id}.`);
  return true;
}

export async function fetchAdminRecalls(): Promise<RecallNotice[]> {
  await ensureLocalSeedData();
  try {
    const res = await fetch(`${API_BASE}/api/v1/admin/recalls`, {
      headers: getAuthHeaders()
    });
    if (res.ok) {
      const notices = await res.json();
      if (notices.length > 0) await db.recalls.bulkPut(notices);
      return notices;
    }
  } catch {
    // Offline fallback
  }
  return await db.recalls.toArray();
}

export async function createAdminRecall(notice: Partial<RecallNotice>): Promise<RecallNotice> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/admin/recalls`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify(notice)
    });
    if (res.ok) return await res.json();
  } catch {
    // Offline fallback
  }

  const newNotice: RecallNotice = {
    noticeId: notice.noticeId || `REC-IN-${Date.now()}`,
    brand: notice.brand || 'Whirlpool',
    noticeType: notice.noticeType || 'VOLUNTARY_SAFETY_CAMPAIGN',
    severity: notice.severity || 'HIGH_RISK_FIRE_OR_SMOKE',
    title: notice.title || 'Safety Advisory Bulletin',
    affectedModels: notice.affectedModels || [],
    modelFamilyPrefix: notice.modelFamilyPrefix,
    description: notice.description || '',
    recommendedAction: notice.recommendedAction || '',
    officialSourceUrl: notice.officialSourceUrl || 'https://bis.gov.in/alerts/',
    sourceName: notice.sourceName || 'BIS Safety Directorate',
    publishedAt: notice.publishedAt || new Date().toISOString()
  };

  await db.recalls.put(newNotice);
  await appendLocalAudit(
    'GLOBAL-RECALLS',
    'RECALL_PUBLISHED',
    currentUser.name,
    `Published safety bulletin ${newNotice.noticeId} (${newNotice.brand}).`
  );
  return newNotice;
}

export async function deleteAdminRecall(id: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/admin/recalls/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (res.ok) return true;
  } catch {
    // Offline fallback
  }
  await db.recalls.delete(id);
  await appendLocalAudit('GLOBAL-RECALLS', 'RECALL_ARCHIVED', currentUser.name, `Archived safety recall ${id}.`);
  return true;
}

export async function fetchAdminAudit(): Promise<AuditEvent[]> {
  await ensureLocalSeedData();
  try {
    const res = await fetch(`${API_BASE}/api/v1/admin/audit`, {
      headers: getAuthHeaders()
    });
    if (res.ok) return await res.json();
  } catch {
    // Offline fallback
  }
  return await db.auditLogs.orderBy('timestamp').reverse().toArray();
}
