<div align="center">

# WarraFix

**The evidence-first warranty reconciliation, safety recall screening, and field diagnostics workspace for independent appliance technicians.**

[![Java 21](https://img.shields.io/badge/Java-21_LTS-ED8B00?logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.4.3-6DB33F?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Easy Rules](https://img.shields.io/badge/Easy_Rules-4.1.0-0EA5E9)](https://github.com/j-easy/easy-rules)
[![React 18](https://img.shields.io/badge/React-18_TypeScript-61DAFB?logo=react&logoColor=111827)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/Python-FastAPI_3.12-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas_8.0-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-Apache_2.0-2563EB)](LICENSE)

</div>

---

## Why WarraFix?

Independent technicians and small repair workshops handle the vast majority of doorstep appliance service across India, yet face three daily obstacles at the homeowner's door:

1. **Buried Warranty Terms:** Does a Samsung Digital Inverter motor carry 10-year coverage for parts only, or labor too?
2. **Fragmented Safety Bulletins:** India has no single universal consumer recall portal; field techs rarely learn of moisture or earthing hazards until failures recur.
3. **Basement Dead Zones & Trust:** Utility corridors and basement flats drop 4G signal, and homeowners lose paper GST invoices—leading to billing friction.

**WarraFix** creates a single auditable, offline-capable case docket:
- **Captures & hashes evidence** (`SHA-256` leaf digests + interactive Merkle seal matrix).
- **Requires technician sign-off** (`raw file -> OCR proposal -> human-verified fact`) before any rule fires.
- **Executes deterministic rules via Easy Rules 4.1.0** (zero LLM hallucinations in warranty evaluation).
- **Screens BIS & OEM safety campaigns** with mandatory non-adjudication disclosures.
- **Exports source-cited A4 PDF Evidence Packets** (`OpenPDF`) and **5-language regional doorstep briefings** (Hindi, Kannada, Tamil, Telugu, English) with speech synthesis.

---

## Key Capabilities

### Dual-Portal Role-Based Access Control (RBAC)
* **Admin Command Portal (`ADMIN`):** Live organizational KPIs, technician territory workload telemetry, subsystem defect charts, live case reassignment & audited overrides (`PUT /api/v1/admin/cases/{id}/override`), human-approved **EasyRules** clause builder, BIS/OEM **Safety Bulletin** publisher, and immutable **Audit Feed**.
* **Field Technician Portal (`TECHNICIAN`):** Strict tenant and technician isolation (`403 Forbidden` on `/api/v1/admin/**`), filtered doorstep case queue, and zero-network **IndexedDB Basement Mode**.

### Futuristic Technician Diagnostics Suite
* **Interactive Appliance Topology HUD:** Clickable 6-node SVG subsystem schematic (`PCB`, `Drive Motor`, `Spider Drum`, `Drain Pump`, `Inlet Valve`, `Door Lock`) mapped directly to case findings.
* **5-Axis Evidence Sufficiency Radar:** Real-time claim readiness score across *Label OCR*, *Defect Proof*, *Invoice Chain*, *Surge Defense*, and *Policy Clause*.
* **WarraFix Error Code Decrypter:** Instant multimeter impedance specs and Indian grid voltage diagnostics (`3C/3E`, `LE`, `OE`, `UE`, `dE`, etc.).
* **Regional Customer Script (TTS):** Clear coverage vs. labor explanation cards in `HI`, `KN`, `TA`, `TE`, and `EN` with `Web Speech API` readout and WhatsApp share formatting.

---

## System Architecture

```mermaid
flowchart TD
    subgraph Client ["Client Layer (Offline-First PWA)"]
        UI["React 18 + TypeScript + Vite"]
        IDB[("Dexie IndexedDB\n(Offline Basement Sync Queue)")]
        UI <--> IDB
    end

    subgraph Backend ["Core Modular Monolith (Java 21 + Spring Boot 3.4.3 :8081)"]
        API["REST Controllers & RBAC Guard"]
        RulesEngine["Easy Rules 4.1.0\n(Deterministic Rule Engine)"]
        RecallEngine["Multi-Tier Recall Screener\n(Exact / Family Prefix / Disclaimer)"]
        PDFGen["OpenPDF 2.0.3 Engine\n(A4 Evidence Packet)"]
        AuditLog["Cryptographic Audit Service\n(SHA-256 Evidence Chain)"]

        API --> RulesEngine
        API --> RecallEngine
        API --> PDFGen
        API --> AuditLog
    end

    subgraph AIService ["AI Microservice (Python 3.12 + FastAPI :8000)"]
        OCR["PaddleOCR + Regex Parser"]
        Embedding["Sentence Transformers\n(all-MiniLM-L6-v2, 384-dim)"]
        Hybrid["MongoDB $rankFusion Search\n(70% Vector / 30% BM25)"]
        Narrative["Audited Narrative Drafter"]
    end

    subgraph Database ["Data & Storage Layer"]
        Mongo[("MongoDB Atlas Local 8.0.6\n(Fallback to In-Memory Store if Offline)")]
        LocalDisk[("Evidence Vault\n./data/evidence/")]
    end

    UI -->|REST / JSON| API
    API -->|WebClient 3s Timeout| OCR
    API -->|WebClient| Hybrid
    RulesEngine --> Mongo
    RecallEngine --> Mongo
    API --> LocalDisk
```

---

## Tech Stack

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Dexie (IndexedDB), Lucide Icons | Offline-first field reliability in zero-signal basements with crisp SVG telemetry. |
| **Core Backend** | Java 21 LTS, Spring Boot 3.4.3, Easy Rules 4.1.0, OpenPDF 2.0.3 | Strict tenant isolation, auditability, and 100% deterministic policy evaluation without AI hallucination risk. |
| **AI Service** | Python 3.12, FastAPI, `all-MiniLM-L6-v2` (384-dim), PaddleOCR | Proposes rating-plate fields and semantic clause matches; technicians verify every fact before rule execution. |
| **Database** | MongoDB Atlas Local 8.0.6 (`$rankFusion` Vector + BM25) | Combines exact alphanumeric model matching (`WA65T4262BW`) with symptom search; seamless in-memory fallback for standalone demos. |

---

## The 5 Grounded Result States

WarraFix **never outputs "approved" or "safe"** because independent technicians do not legally bind OEMs:

1. `SUPPORTED_BY_EVIDENCE` — Verified component, model, and age match a human-approved OEM warranty rule.
2. `POTENTIAL_COVERAGE` — Matching OEM rule exists, pending retail GST invoice or date verification.
3. `NOT_SUPPORTED_BY_KNOWN_RULE` — Appliance age exceeds all active published terms.
4. `UNABLE_TO_DETERMINE` — Brand or model number has not yet been resolved from evidence.
5. `SOURCE_REVIEW_REQUIRED` — No human-approved rule exists for this brand/subsystem pair.

**Recall Screener Rule:** Zero-match checks always return `NO_MATCH_IN_CHECKED_SOURCES` alongside explicit checked-source disclosures—never claiming an appliance is risk-free.

---

## Quick Start

### Option 1: Docker Compose (Full Stack)

```bash
# 1. Clone repository
git clone https://github.com/praveensehrawat/WarraFix.git
cd WarraFix

# 2. Create local environment file
cp .env.example .env

# 3. Build and launch MongoDB Atlas Local, Backend (:8081), AI Service (:8000), and Frontend (:5173)
docker compose up -d --build
```

* **Frontend PWA:** `http://localhost:5173`
* **Backend API Health:** `http://localhost:8081/api/v1/health`
* **AI Service Health:** `http://localhost:8000/health`

---

### Option 2: Native Local Development

#### 1. Java 21 Backend (`:8081`)
> Works standalone (graceful in-memory store) or connected to local MongoDB on `27017`. Requires **JDK 21**.
```bash
cd backend
mvn test
mvn spring-boot:run
```

#### 2. React + TypeScript PWA (`:5173`)
```bash
cd frontend
npm install
npm run dev
```

#### 3. Python AI Microservice (`:8000`, optional)
```bash
cd ai-service
python -m venv .venv
# Windows: .\.venv\Scripts\activate | Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

---

## Core REST API Endpoints

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | Backend health & Easy Rules engine metadata |
| `GET` / `POST` | `/api/v1/cases` | Tech / Admin | List cases (tech-isolated) or open a new doorstep docket |
| `POST` | `/api/v1/cases/{caseId}/evidence` | Tech / Admin | Upload nameplate/invoice photo, compute SHA-256, run OCR |
| `POST` | `/api/v1/facts/{factId}/confirm` | Tech / Admin | Technician verification lock (`humanVerified = true`) |
| `POST` | `/api/v1/cases/{caseId}/assessments` | Tech / Admin | Execute Easy Rules 4.1.0 deterministic evaluation |
| `POST` | `/api/v1/cases/{caseId}/recall-checks` | Tech / Admin | Screen BIS & OEM safety campaign corpus |
| `GET` | `/api/v1/cases/{caseId}/report` | Tech / Admin | Stream A4 Case Evidence Packet PDF (`application/pdf`) |
| `GET` | `/api/v1/admin/kpis` | `ADMIN` only | Organization KPIs & defect metrics (`403` for Tech) |
| `PUT` | `/api/v1/admin/cases/{caseId}/override` | `ADMIN` only | Reassign technician / override status with audit trail |
| `GET/POST/DEL` | `/api/v1/admin/rules` | `ADMIN` only | Manage human-approved OEM warranty policy clauses |
| `GET/POST/DEL` | `/api/v1/admin/recalls` | `ADMIN` only | Publish or archive BIS / OEM safety bulletins |
| `GET` | `/api/v1/admin/audit` | `ADMIN` only | Immutable organization governance & action log |

---

## Seeded Verification Scenarios

| Docket # | Appliance Model | Fault Component | Deterministic Outcome | Safety Recall Outcome |
| :--- | :--- | :--- | :--- | :--- |
| `WF-2026-8841` | Samsung `WA65T4262BW` (3 yrs) | `motor` | `SUPPORTED_BY_EVIDENCE` (10-yr parts covered, labor billable) | `EXACT_IDENTIFIER_MATCH` (`REC-IN-2024-SAM-0881`) |
| `WF-2026-8842` | LG `FHM1207ZDL` (11 yrs) | `motor` | `NOT_SUPPORTED_BY_KNOWN_RULE` (Exceeds 120-mo limit) | `NO_MATCH_IN_CHECKED_SOURCES` |
| `WF-2026-8843` | Whirlpool `WH-ROYAL-75` (16 mos) | `drain_pump` | `SUPPORTED_BY_EVIDENCE` (24-mo parts & labor covered) | `EXACT_IDENTIFIER_MATCH` (`REC-IN-2025-WHP-0314`) |

---

## Repository Structure

```text
WarraFix/
├── .github/workflows/ci.yml        # GitHub Actions CI (Java 21, React TS, Python checks)
├── docker-compose.yml              # Full stack orchestration (Mongo 8.0, Backend, AI, Frontend)
├── .env.example                    # Environment template (ports 8081 / 8000 / 5173)
├── LICENSE                         # Apache License 2.0
├── docs/
│   ├── decisions.md                # Architecture Decision Records (ADRs)
│   └── validation-log.md           # Field technician interviews & Phase 0 validation
├── infra/mongo/init/
│   ├── 01_indexes.js               # 384-dim Vector, BM25 & compound collection indexes
│   └── 02_seed_data.js             # Synchronized rules, recall bulletins & demo cases
├── backend/                        # Java 21 + Spring Boot 3.4.3 Modular Monolith
│   ├── pom.xml
│   ├── Dockerfile
│   └── src/
│       ├── main/java/com/warrafix/ # admin, audit, cases, config, evidence, recalls, reports, rules
│       └── test/java/com/warrafix/ # Deterministic rules, recall screening & RBAC MockMvc tests
├── ai-service/                     # Python 3.12 + FastAPI OCR, Embeddings & Hybrid Search
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
└── frontend/                       # React 18 + TypeScript + Dexie Offline-First PWA
    ├── package.json
    ├── Dockerfile
    └── src/
        ├── api/client.ts           # Network client with full IndexedDB offline parity
        ├── lib/                    # TypeScript contracts & Dexie database schema
        └── components/             # Dual Portals, Topology HUD, Radar Chart, Decrypter, Seal, Scripts
```

---

## License

Licensed under the [Apache License 2.0](LICENSE).

---

<div align="center">

### WarraFix

Maintained by **[Praveen Sehrawat](https://github.com/praveensehrawat)**

[![GitHub](https://img.shields.io/badge/GitHub-praveensehrawat-181717?style=for-the-badge&logo=github)](https://github.com/praveensehrawat)
[![WarraFix](https://img.shields.io/badge/Project-WarraFix-2563EB?style=for-the-badge)](https://github.com/praveensehrawat/WarraFix)

</div>
