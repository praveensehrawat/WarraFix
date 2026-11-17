// WarrantyRadar — Seed Fixtures
const dbTarget = db.getSiblingDB("warrantyradar");

print("--> [WarrantyRadar] Seeding initial human-approved rules & recall fixtures...");

// 1. Seed Human-Approved Rules
dbTarget.warranty_rules.deleteMany({});
dbTarget.warranty_rules.insertMany([
  {
    rule_id: "RULE-SAM-WM-MTR-01",
    market: "IN",
    brand: "Samsung",
    product_category: "washing_machine",
    component: "motor",
    coverage_type: "parts_only",
    duration_months: 120, // 10 years Digital Inverter Motor
    purchase_proof_required: true,
    labor_covered: false,
    approval_status: "human_approved",
    source_version_id: "SAM-IN-WM-2024-V2",
    clause_ref: "Clause 3.1.b (Digital Inverter Motor Special Limited Warranty)",
    source_url: "https://www.samsung.com/in/support/warranty/",
    approved_by: "Lead Technician Verification Board",
    approved_at: new Date()
  },
  {
    rule_id: "RULE-SAM-WM-MTR-02",
    market: "IN",
    brand: "Samsung",
    product_category: "washing_machine",
    component: "motor",
    coverage_type: "labour",
    duration_months: 24, // 2 years general warranty
    purchase_proof_required: true,
    labor_covered: true,
    approval_status: "human_approved",
    source_version_id: "SAM-IN-WM-2024-V2",
    clause_ref: "Clause 1.2 (Standard Comprehensive Coverage)",
    source_url: "https://www.samsung.com/in/support/warranty/",
    approved_by: "Lead Technician Verification Board",
    approved_at: new Date()
  },
  {
    rule_id: "RULE-SAM-WM-DRUM-01",
    market: "IN",
    brand: "Samsung",
    product_category: "washing_machine",
    component: "drum",
    coverage_type: "parts_only",
    duration_months: 36,
    purchase_proof_required: true,
    labor_covered: false,
    approval_status: "human_approved",
    source_version_id: "SAM-IN-WM-2024-V2",
    clause_ref: "Clause 2.4 (Diamond Drum Structure)",
    source_url: "https://www.samsung.com/in/support/warranty/",
    approved_by: "Lead Technician Verification Board",
    approved_at: new Date()
  },
  {
    rule_id: "RULE-LG-WM-MTR-01",
    market: "IN",
    brand: "LG",
    product_category: "washing_machine",
    component: "motor",
    coverage_type: "parts_only",
    duration_months: 120, // 10 years Smart Inverter
    purchase_proof_required: true,
    labor_covered: false,
    approval_status: "human_approved",
    source_version_id: "LG-IN-WM-2024-V1",
    clause_ref: "Clause 4.1 (Direct Drive / Smart Inverter Motor)",
    source_url: "https://www.lg.com/in/support/warranty-terms",
    approved_by: "Lead Technician Verification Board",
    approved_at: new Date()
  },
  {
    rule_id: "RULE-WHIRL-WM-PMP-01",
    market: "IN",
    brand: "Whirlpool",
    product_category: "washing_machine",
    component: "drain_pump",
    coverage_type: "parts_and_labour",
    duration_months: 24,
    purchase_proof_required: true,
    labor_covered: true,
    approval_status: "human_approved",
    source_version_id: "WHIRL-IN-WM-2023-V3",
    clause_ref: "Clause 2.1 (Drain and Fill Subsystem)",
    source_url: "https://www.whirlpoolindia.com/warranty",
    approved_by: "Lead Technician Verification Board",
    approved_at: new Date()
  }
]);

// 2. Seed Realistic Recall & Safety Notices (labeled as verified fixtures)
dbTarget.recall_notices.deleteMany({});
dbTarget.recall_notices.insertMany([
  {
    notice_id: "REC-IN-2024-SAM-0881",
    brand: "Samsung",
    market: "IN",
    notice_type: "VOLUNTARY_SAFETY_CAMPAIGN",
    severity: "HIGH_RISK_FIRE_OR_SMOKE",
    title: "Top-Load Washing Machine Drain Pump Control Board Inspection",
    affected_models: ["WA65T4262BW", "WA65T4262GG", "WA70T4262BW", "WA70T4262GS"],
    model_family_prefix: "WA65T",
    serial_number_ranges: ["01JAN2021-31DEC2022-BATCH-A", "IN-SAM-21*"],
    description: "Internal moisture ingress in unsealed control board connector may cause localized overheating or charring under humid basement conditions.",
    recommended_action: "Free technician visit to install moisture-barrier silicone sealant and updated harness assembly. Do not operate unattended until checked.",
    official_source_url: "https://www.bis.gov.in/public-alerts/samsung-topload-2024-0881",
    source_name: "BIS Consumer Safety & Manufacturer Bulletin",
    published_at: new Date("2024-04-12T00:00:00Z"),
    last_verified_at: new Date()
  },
  {
    notice_id: "REC-IN-2023-LG-0412",
    brand: "LG",
    market: "IN",
    notice_type: "SAFETY_ADVISORY",
    severity: "MEDIUM_VIBRATION_HAZARD",
    title: "Front Load Washer Drum Damper Bracket Fastener Check",
    affected_models: ["FHM1207ZDL", "FHT1408ZWL"],
    model_family_prefix: "FHM1207",
    serial_number_ranges: ["LG-IN-2023-M01*"],
    description: "Potential loosening of rear damper fastener leading to excessive tub excursion and banging during 1200 RPM high-speed spin cycle.",
    recommended_action: "Torque check and retrofitting of self-locking flange nuts at zero cost to owner.",
    official_source_url: "https://www.lg.com/in/support/notice/2023-damper-advisory",
    source_name: "LG India Technical Service Advisory",
    published_at: new Date("2023-11-05T00:00:00Z"),
    last_verified_at: new Date()
  },
  {
    notice_id: "REC-IN-2024-WHIRL-0199",
    brand: "Whirlpool",
    market: "IN",
    notice_type: "FIELD_MODIFICATION",
    severity: "ELECTRICAL_GROUND_INSPECTION",
    title: "Top-Loader Earthing Lug Inspection for Rural Grid Installations",
    affected_models: ["WH-ROYAL-75", "WH-PREMIER-80"],
    model_family_prefix: "WH-ROYAL",
    serial_number_ranges: ["*"],
    description: "Earthing lug fastener may exhibit surface oxidation if exposed to borewell water salinity.",
    recommended_action: "Clean contact terminal and replace with cadmium-plated bolt.",
    official_source_url: "https://www.whirlpoolindia.com/safety-bulletins/2024-0199",
    source_name: "Whirlpool India Quality Directorate",
    published_at: new Date("2024-02-18T00:00:00Z"),
    last_verified_at: new Date()
  }
]);

print("--> [WarrantyRadar] Seed fixtures inserted successfully.");
