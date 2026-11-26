// WarraFix — Seed Fixtures (Synchronized with Backend & Offline PWA Seeds)
const dbTarget = db.getSiblingDB("warrafix");

print("--> [WarraFix] Seeding initial human-approved rules & recall fixtures...");

// 1. Seed Human-Approved Rules (5 Official India Appliance Policy Bindings)
dbTarget.warranty_rules.deleteMany({});
dbTarget.warranty_rules.insertMany([
  {
    _id: "RULE-SAM-WM-MTR-01",
    rule_id: "RULE-SAM-WM-MTR-01",
    market: "IN",
    brand: "Samsung",
    product_category: "washing_machine",
    component: "motor",
    coverage_type: "parts_only",
    duration_months: 120,
    purchase_proof_required: true,
    labor_covered: false,
    approval_status: "human_approved",
    source_version_id: "SAM-IN-WM-2026-V2",
    clause_ref: "Clause 3.1.b (Digital Inverter Motor 10-Yr Limited Parts Warranty)",
    source_url: "https://www.samsung.com/in/support/warranty/",
    approved_by: "Lead Technician Verification Board",
    approved_at: new Date()
  },
  {
    _id: "RULE-SAM-WM-PMP-02",
    rule_id: "RULE-SAM-WM-PMP-02",
    market: "IN",
    brand: "Samsung",
    product_category: "washing_machine",
    component: "drain_pump",
    coverage_type: "parts_and_labour",
    duration_months: 24,
    purchase_proof_required: true,
    labor_covered: true,
    approval_status: "human_approved",
    source_version_id: "SAM-IN-WM-2026-V2",
    clause_ref: "Clause 1.2 (24-Month Comprehensive Standard Appliance Coverage)",
    source_url: "https://www.samsung.com/in/support/warranty/",
    approved_by: "Lead Technician Verification Board",
    approved_at: new Date()
  },
  {
    _id: "RULE-LG-WM-MTR-01",
    rule_id: "RULE-LG-WM-MTR-01",
    market: "IN",
    brand: "LG",
    product_category: "washing_machine",
    component: "motor",
    coverage_type: "parts_only",
    duration_months: 120,
    purchase_proof_required: true,
    labor_covered: false,
    approval_status: "human_approved",
    source_version_id: "LG-IN-WM-2026-V1",
    clause_ref: "Clause DD-01 (10-Year Direct Drive Stator & Rotor Parts Warranty)",
    source_url: "https://www.lg.com/in/support/warranty-terms",
    approved_by: "Lead Technician Verification Board",
    approved_at: new Date()
  },
  {
    _id: "RULE-WHP-WM-PMP-01",
    rule_id: "RULE-WHP-WM-PMP-01",
    market: "IN",
    brand: "Whirlpool",
    product_category: "washing_machine",
    component: "drain_pump",
    coverage_type: "parts_and_labour",
    duration_months: 24,
    purchase_proof_required: true,
    labor_covered: true,
    approval_status: "human_approved",
    source_version_id: "WHP-IN-WM-2026-V1",
    clause_ref: "Clause 2.1 (Whirlpool 2-Year Comprehensive Functional Parts Term)",
    source_url: "https://www.whirlpoolindia.com/warranty",
    approved_by: "Lead Technician Verification Board",
    approved_at: new Date()
  },
  {
    _id: "RULE-IFB-WM-PCB-01",
    rule_id: "RULE-IFB-WM-PCB-01",
    market: "IN",
    brand: "IFB",
    product_category: "washing_machine",
    component: "pcb",
    coverage_type: "parts_and_labour",
    duration_months: 48,
    purchase_proof_required: true,
    labor_covered: true,
    approval_status: "human_approved",
    source_version_id: "IFB-IN-WM-2026-V1",
    clause_ref: "Clause SC-04 (IFB 4-Year Super Comprehensive Warranty Term)",
    source_url: "https://www.ifbappliances.com/warranty-policy",
    approved_by: "Lead Technician Verification Board",
    approved_at: new Date()
  }
]);

// 2. Seed Active India Safety & Recall Bulletins
dbTarget.recall_notices.deleteMany({});
dbTarget.recall_notices.insertMany([
  {
    _id: "REC-IN-2024-SAM-0881",
    notice_id: "REC-IN-2024-SAM-0881",
    brand: "Samsung",
    market: "IN",
    notice_type: "VOLUNTARY_SAFETY_CAMPAIGN",
    severity: "HIGH_RISK_FIRE_OR_SMOKE",
    title: "Top-Load Washing Machine Drain Pump Harness Moisture Campaign",
    affected_models: ["WA65T4262BW", "WA70T4262BW", "WA65A4002VS"],
    model_family_prefix: "WA65T",
    serial_number_ranges: ["01JAN2021-31DEC2022-BATCH-A", "IN-SAM-21*"],
    description: "Internal moisture ingress in unsealed control-to-pump harness connector may cause localized overheating in high-humidity zones.",
    recommended_action: "Complimentary field retrofit: inspect connector pins and fit flame-retardant silicone moisture sleeve.",
    official_source_url: "https://bis.gov.in/alerts/2024-0881",
    source_name: "BIS Safety Directorate",
    published_at: new Date("2024-04-12T00:00:00Z"),
    last_verified_at: new Date()
  },
  {
    _id: "REC-IN-2025-WHP-0314",
    notice_id: "REC-IN-2025-WHP-0314",
    brand: "Whirlpool",
    market: "IN",
    notice_type: "SERVICE_ADVISORY",
    severity: "ELECTRICAL_SHOCK_HAZARD",
    title: "EMI Suppression Capacitor Terminal Strain Bulletin",
    affected_models: ["WH-ROYAL-75", "WH-BLOOM-70"],
    model_family_prefix: "WH-ROYAL",
    serial_number_ranges: ["WH-IN-2024-*", "WH-IN-2025-*"],
    description: "High-spin vibration may loosen mains EMI filter spade terminal in select 2024-2025 batches.",
    recommended_action: "Check mains earth continuity and crimp locking insulated lug during doorstep service.",
    official_source_url: "https://bis.gov.in/alerts/2025-0314",
    source_name: "BIS & OEM Regional Service Desk",
    published_at: new Date("2025-02-18T00:00:00Z"),
    last_verified_at: new Date()
  }
]);

// 3. Seed Demo Repair Cases (Synchronized with Backend & Offline PWA Seeds)
dbTarget.repair_cases.deleteMany({ _id: { $in: ["CASE-DEMO-001", "CASE-DEMO-002", "CASE-DEMO-003"] } });
const now = Date.now();
dbTarget.repair_cases.insertMany([
  {
    _id: "CASE-DEMO-001",
    organization_id: "org-demo",
    case_number: "WF-2026-8841",
    created_by: "Rajesh Sharma",
    technician_name: "Rajesh Sharma",
    customer_name: "Sunita Menon",
    customer_phone: "+91 98450 12345",
    service_location: "Flat 402, Green Glen Layout, Bellandur, Bengaluru",
    status: "WAITING_EVIDENCE",
    issue_summary: "Washer will not agitate or spin; 3C / 3E code flashing and grinding noise from lower motor housing.",
    device: {
      brand: "Samsung",
      category: "washing_machine",
      modelRaw: "WA65T4262BW/TL",
      modelNormalized: "WA65T4262BW",
      serialRaw: "07X453ZN800192K",
      purchaseDate: new Date(now - 3 * 365 * 86400 * 1000),
      market: "IN",
      failureComponent: "motor"
    },
    evidence_ids: [],
    opened_at: new Date(now - 2 * 3600 * 1000),
    updated_at: new Date(now - 2 * 3600 * 1000)
  },
  {
    _id: "CASE-DEMO-002",
    organization_id: "org-demo",
    case_number: "WF-2026-8842",
    created_by: "Mohammed Farooq",
    technician_name: "Mohammed Farooq",
    customer_name: "Vikram Singhania",
    customer_phone: "+91 98110 56789",
    service_location: "B-12, Sector 62, Noida",
    status: "ASSESSED",
    issue_summary: "Direct drive motor stator burnt out after 11 years; LE error displayed during heavy cycle.",
    device: {
      brand: "LG",
      category: "washing_machine",
      modelRaw: "FHM1207ZDL",
      modelNormalized: "FHM1207ZDL",
      serialRaw: "LG-IN-2015-X99",
      purchaseDate: new Date(now - 11 * 365 * 86400 * 1000),
      market: "IN",
      failureComponent: "motor"
    },
    evidence_ids: [],
    opened_at: new Date(now - 24 * 3600 * 1000),
    updated_at: new Date(now - 24 * 3600 * 1000)
  },
  {
    _id: "CASE-DEMO-003",
    organization_id: "org-demo",
    case_number: "WF-2026-8843",
    created_by: "Rajesh Sharma",
    technician_name: "Rajesh Sharma",
    customer_name: "Ananya Rao",
    customer_phone: "+91 99001 77421",
    service_location: "14th Main, HSR Layout Sector 2, Bengaluru",
    status: "OPEN",
    issue_summary: "Water fails to drain at end of rinse; pump humming intermittently with lint blockage suspicion.",
    device: {
      brand: "Whirlpool",
      category: "washing_machine",
      modelRaw: "WH-ROYAL-75",
      modelNormalized: "WH-ROYAL-75",
      serialRaw: "WH-2025-PUMP-01",
      purchaseDate: new Date(now - 16 * 30 * 86400 * 1000),
      market: "IN",
      failureComponent: "drain_pump"
    },
    evidence_ids: [],
    opened_at: new Date(now - 5 * 3600 * 1000),
    updated_at: new Date(now - 5 * 3600 * 1000)
  }
]);

print("--> [WarraFix] Seed fixtures inserted successfully.");
