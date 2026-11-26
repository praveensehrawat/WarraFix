# Architecture Decision Records (ADRs)

## ADR 01: Modular Monolith in Java 21 + Spring Boot 3.x for Rules & Audit Core
- **Context**: Warranty determinations and compliance audits demand strict consistency, tenant isolation, and deterministic execution. LLMs cannot be trusted to adjudicate legal/contractual warranty coverage.
- **Decision**: Java 21 LTS with Spring Boot 3.4.3. Easy Rules 4.1.0 engine evaluates pure Java POJO rules against technician-verified facts.
- **Consequences**: Deterministic coverage checks, strongly-typed audit trails, compile-time safety, zero hallucinations in adjudication.

## ADR 02: MongoDB Atlas Local with Hybrid $rankFusion Search (70% Vector / 30% Lexical)
- **Context**: Appliance technical queries involve both exact alphanumeric identifiers (e.g. `WA65T4262BW/TL`, `E4 error code`) and semantic language (e.g. "drum vibration during spin cycle"). MySQL's vector type lacks native ANN vector search index, and traditional BM25 is un-tunable in relational setups.
- **Decision**: MongoDB Atlas Local 8.0.x with reciprocal rank fusion (`$rankFusion` combining `$vectorSearch` and `$search` BM25). 384 dimensions matching `all-MiniLM-L6-v2`.
- **Dimension Rule**: Exactly 384 dimensions in model output, Python AI service config, and MongoDB vector index definition.

## ADR 03: Dual OCR Architecture (PaddleOCR + Regex Pattern Extraction)
- **Context**: Nameplates on Indian appliances are often scratched, angled, photographed in dim utility areas, or stamped on metallic foil.
- **Decision**: PaddleOCR with angle classification enabled as primary extractor, backed by heuristic regex matching for standard Indian appliance serials and model naming conventions.
- **Evidence Rule**: Extracted facts are stored with `humanVerified: false`. The technician must explicitly confirm or correct facts before they feed the rules engine.

## ADR 04: The 5 Grounded Result States (Never "Approved" or "Safe")
- **Context**: Third-party technicians cannot legally approve claims on behalf of OEMs.
- **Decision**: Five non-adjudicating result states:
  1. `SUPPORTED_BY_EVIDENCE`
  2. `POTENTIAL_COVERAGE`
  3. `NOT_SUPPORTED_BY_KNOWN_RULE`
  4. `UNABLE_TO_DETERMINE`
  5. `SOURCE_REVIEW_REQUIRED`
- **Recall Rule**: Recall checks return `NO_MATCH_IN_CHECKED_SOURCES` with a mandatory disclosure of sources searched, never "No recall exists" or "Safe".

## ADR 05: Offline-First PWA (React + TypeScript + Dexie IndexedDB)
- **Context**: Technicians frequently work in basements, apartment elevator lobbies, and ground-floor utility corridors where cellular signals fail.
- **Decision**: React PWA using Dexie (IndexedDB) for local case cache and offline mutation queuing. Works seamlessly with or without network.
