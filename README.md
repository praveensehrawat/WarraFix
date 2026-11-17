# WarrantyRadar 📡🇮🇳

> **The evidence-first repair and warranty case workspace for independent appliance technicians in India.**

Solo technicians and small repair shops (89% of India's 11,179 repair businesses) face a daily dilemma at the customer's door:
* **"Is this motor under 10-year warranty, and does it cover labor?"**
* **"Is there an active safety recall or service bulletin for this washer batch?"**
* **"How do I prove the diagnostic findings to the homeowner so they trust my repair quote?"**

India has no central recall database. Official warranty clauses are buried in multi-page manuals, and homeowners lose paper bills. Technicians either guess, overcharge, or make endless phone calls to service centers while standing on the customer's balcony.

**WarrantyRadar creates one traceable, versioned case:**
1. Captures appliance rating plate photos & extracts data via OCR.
2. Requires technician confirmation of key facts (raw file → extracted fact → technician-verified fact).
3. Evaluates deterministic warranty coverage using **Easy Rules 4.1.0** (zero LLM hallucinations in coverage rules).
4. Screens models against **Bureau of Indian Standards (BIS)** and OEM safety bulletins.
5. Populates the signature **"Unknown" Panel** (`What We Know / What We Don't Know / What To Ask Next`).
6. Generates a cryptographic, source-cited **Case Evidence Packet (A4 PDF)** that serves as the trust document for both technician and customer.

---

## 🏛 System Architecture

```mermaid
flowchart TD
    subgraph Client ["Client Layer (Offline-First PWA)"]
        UI["React + TypeScript PWA"]
        IDB[("Dexie IndexedDB\n(Basement Mode)")]
        UI <--> IDB
    end

    subgraph Backend ["Core Monolith (Java 21 + Spring Boot 3.4.x)"]
        API["REST Controllers\n(Cases, Evidence, Audits)"]
        RulesEngine["Easy Rules 4.1.0\n(Deterministic Rules Engine)"]
        RecallEngine["Multi-Tier Recall Screener\n(Exact / Prefix / Description)"]
        PDFGen["OpenPDF Packet Engine\n(A4 Evidence Packet Stream)"]
        AuditLog["Cryptographic Audit Trail\n(SHA-256 Hashes)"]

        API --> RulesEngine
        API --> RecallEngine
        API --> PDFGen
        API --> AuditLog
    end

    subgraph AIService ["AI Service (Python 3.12 + FastAPI)"]
        OCR["PaddleOCR 3.7.0\n(Rating Plate & Bill Parser)"]
        Embedding["Sentence Transformers\n(all-MiniLM-L6-v2 384-dim)"]
        Hybrid["Hybrid Search Engine\n($rankFusion 70% Vector / 30% Lexical)"]
        Narrative["Grok 4.1 Fast\n(Audited Narrative Drafter)"]
    end

    subgraph Database ["Data & Storage Layer"]
        Mongo[("MongoDB Atlas Local 8.0.6\n• Vector Search (384-dim)\n• Atlas Search BM25\n• Compound Indexes")]
        LocalDisk[("Evidence Storage\n/data/evidence/")]
    end

    UI -->|REST / JSON| API
    API -->|Internal WebClient| OCR
    API -->|Internal WebClient| Hybrid
    RulesEngine --> Mongo
    RecallEngine --> Mongo
    API --> LocalDisk
```

---

## 🧩 Tech Stack & The 20,000 IQ Decisions

| Layer | Technology | Architectural Rationale |
| :--- | :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Dexie (IndexedDB) | **Works offline in basements.** Technicians frequently lose cellular connectivity in utility corridors and basements. IndexedDB caches cases locally with optimistic UI. |
| **Core Backend** | Java 21 LTS + Spring Boot 3.4.x (Virtual Threads) | **Owns deterministic rules, isolation & audit trail.** Legal warranty adjudication must never be delegated to an LLM. Easy Rules 4.1.0 POJOs guarantee 100% predictable, repeatable coverage decisions. |
| **AI Service** | Python 3.12 + FastAPI | Fast image OCR (PaddleOCR), embeddings generation, and hybrid retrieval. Returns *proposals*; the Java monolith validates, checks human approvals, and stores. |
| **Embeddings & Search** | `all-MiniLM-L6-v2` (384 Dimensions) + MongoDB `$rankFusion` | Vector search (70%) + Lexical BM25 (30%). Alphanumeric model numbers (e.g. `WA65T4262BW`) must rank high, while natural language symptom queries still match relevant clauses. |
| **PDF Packet** | OpenPDF 2.0.3 | Generates downloadable A4 Case Evidence Packets with cryptographic hashes, clause citations, and disclaimer watermarks. |

---

## ⚖️ The 5 Grounded Result States

WarrantyRadar **never says "approved" or "safe"** because third-party technicians cannot legally bind manufacturers. It returns five defensible states:

1. `SUPPORTED_BY_EVIDENCE`: Component qualifies under an authoritative, human-approved OEM warranty clause.
2. `POTENTIAL_COVERAGE`: Model matches coverage criteria, but proof of purchase (GST invoice / bill) remains pending technician verification.
3. `NOT_SUPPORTED_BY_KNOWN_RULE`: Appliance age or component exceeds all published manufacturer terms.
4. `UNABLE_TO_DETERMINE`: Model number or failure component could not be resolved from provided evidence.
5. `SOURCE_REVIEW_REQUIRED`: No verified rule exists in the database for this specific brand/subsystem; manual escalation required.

---

## 🔍 The Signature "Unknown" Panel

The app guides technicians through ambiguous on-site diagnoses by dividing findings into three actionable columns:
* **What We Know**: Verified brand, normalized model, component under test, calculated age in months.
* **What We Don't Know**: Missing retail invoice, whether warranty was registered online, unknown motor winding resistance.
* **What To Ask Next**: Actionable next steps (e.g., *"Ask homeowner for Amazon/Flipkart invoice SMS"*, *"Measure motor stator coil impedance with multimeter"*).

---

## 🚨 Safety & Recall Screener

India has no unified recall clearinghouse. WarrantyRadar screens active bulletins from:
1. Bureau of Indian Standards (BIS) Public Safety Alerts Repository.
2. OEM Technical Service Advisory Bulletins (India region).
3. Ministry of Consumer Affairs Safety Campaigns.

**Mandatory Trust Rule:** The recall engine **never returns "No recall exists" or "Safe"**. If zero notices match, it returns:
> `NO_MATCH_IN_CHECKED_SOURCES` — *"No match found in the sources checked: [BIS, OEM Service Bulletins]. This does not mean no recall exists."*

---

## 🚀 Quick Start Guide

### Option 1: Docker Compose (All-in-One)

```bash
# 1. Clone repository
git clone <your-repo-url>
cd WarantyRadar

# 2. Configure environment
cp .env.example .env

# 3. Boot MongoDB Atlas Local, Backend, AI Service, and Frontend
docker compose up -d --build

# 4. Check services status
docker compose ps
```

* Frontend PWA: `http://localhost:5173`
* Backend API: `http://localhost:8080/api/v1/health`
* AI Service: `http://localhost:8000/health`

---

### Option 2: Native Development Mode

#### 1. Java 21 Backend
```bash
cd backend
mvn clean spring-boot:run
```
*Health endpoint:* `http://localhost:8080/api/v1/health`

#### 2. Python AI Service
```bash
cd ai-service
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
*AI Health endpoint:* `http://localhost:8000/health`

#### 3. React Frontend PWA
```bash
cd frontend
npm install
npm run dev
```
*Open:* `http://localhost:5173`

---

## 🧪 Verification & Test Scenarios

| Scenario | Model | Fault | Expected Result State | Recall Outcome |
| :--- | :--- | :--- | :--- | :--- |
| **Scenario 1** | Samsung `WA65T4262BW` (3 yrs old) | Motor | `SUPPORTED_BY_EVIDENCE` (10-yr parts covered, labor billable) | `EXACT_IDENTIFIER_MATCH` (Drain pump control board moisture alert) |
| **Scenario 2** | LG `FHM1207ZDL` (11 yrs old) | Motor | `NOT_SUPPORTED_BY_KNOWN_RULE` (Exceeds 10-year term) | `NO_MATCH_IN_CHECKED_SOURCES` |
| **Scenario 3** | Whirlpool `WH-ROYAL-75` (1.5 yrs old) | Drain Pump | `SUPPORTED_BY_EVIDENCE` (24-month parts & labor) | `MODEL_FAMILY_CANDIDATE` (Earthing lug advisory) |

---

## 📁 Repository Structure

```
WarantyRadar/
├── docker-compose.yml          # Full multi-container orchestration
├── .env.example                # Environment variables template
├── docs/
│   ├── decisions.md            # Architecture Decision Records (ADRs)
│   └── validation-log.md       # Technician field interviews & validation
├── infra/
│   └── mongo/init/
│       ├── 01_indexes.js       # Vector (384-dim) & BM25 index setup
│       └── 02_seed_data.js     # Human-approved rules & recall fixtures
├── backend/                    # Java 21 + Spring Boot 3.4.x Modular Monolith
│   ├── pom.xml
│   ├── Dockerfile
│   └── src/main/java/com/warrantyradar/
│       ├── cases/              # Case lifecycle & device identity
│       ├── evidence/           # SHA-256 evidence chain & fact verification
│       ├── rules/              # Easy Rules 4.1.0 engine & 5 result states
│       ├── recalls/            # Multi-tier recall screener & disclaimers
│       ├── reports/            # OpenPDF Case Evidence Packet generator
│       └── audit/              # Cryptographic event trail
├── ai-service/                 # Python 3.12 + FastAPI
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
│       ├── api/                # Health, OCR, Embeddings (384-dim), Retrieve
│       ├── retrieval/          # MongoDB $rankFusion hybrid search
│       └── ingestion/          # PDF policy chunker & vectorizer
└── frontend/                   # React + TypeScript + Dexie PWA
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── lib/db.ts           # Dexie IndexedDB offline store
        ├── components/         # UnknownPanel, CaseDetail, NewCase, etc.
        └── api/client.ts       # Resilient network + offline sync client
```

---

## 📄 Case Evidence Packet Sample

The packet is generated deterministically by `ReportService.java` using OpenPDF and includes:
1. **Header & Legal Watermark**: Case ID, Org ID, Technician & Customer details, Mandatory Non-Adjudication Disclaimer.
2. **Product Identity**: Verified Brand, Rating Plate Model, Resolved Model, Serial Number, Failure Subsystem.
3. **Cryptographic Evidence Chain**: Attached photo/bill file names and SHA-256 checksums.
4. **Deterministic Coverage Assessment**: Applied rules, clause citations, duration limits, and result state.
5. **The Unknown Panel**: What is verified, what is missing, and what remains to be confirmed.
6. **Safety & Recall Screening**: Identified bulletins, recommended corrective actions, sources searched, and disclaimer.
7. **Sign-off Block**: For technician and customer acknowledgment.

---

## 📜 License
Apache License 2.0. Built for the independent technician community of India.
