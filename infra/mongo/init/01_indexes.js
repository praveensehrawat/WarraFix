// WarrantyRadar — MongoDB Atlas Local Index Initialization
// Target DB: warrantyradar

const dbTarget = db.getSiblingDB("warrantyradar");

print("--> [WarrantyRadar] Creating collections and compound indexes...");

// 1. Repair Cases Collection
dbTarget.createCollection("repair_cases");
dbTarget.repair_cases.createIndex({ organization_id: 1, opened_at: -1 });
dbTarget.repair_cases.createIndex({ "device.brand": 1, "device.model_normalized": 1 });
dbTarget.repair_cases.createIndex({ status: 1 });

// 2. Evidence Collection
dbTarget.createCollection("evidence");
dbTarget.evidence.createIndex({ case_id: 1, uploaded_at: -1 });
dbTarget.evidence.createIndex({ checksum: 1 });

// 3. Extracted Facts Collection
dbTarget.createCollection("extracted_facts");
dbTarget.extracted_facts.createIndex({ evidence_id: 1, case_id: 1 });
dbTarget.extracted_facts.createIndex({ human_verified: 1 });

// 4. Warranty Rules Collection
dbTarget.createCollection("warranty_rules");
dbTarget.warranty_rules.createIndex(
  { market: 1, brand: 1, product_category: 1, component: 1, approval_status: 1 },
  { name: "rule_lookup_idx" }
);

// 5. Recall Notices Collection
dbTarget.createCollection("recall_notices");
dbTarget.recall_notices.createIndex({ brand: 1, affected_models: 1 });
dbTarget.recall_notices.createIndex({ notice_id: 1 }, { unique: true });

// 6. Assessments Collection
dbTarget.createCollection("assessments");
dbTarget.assessments.createIndex({ case_id: 1, evaluated_at: -1 });

// 7. Audit Events Collection
dbTarget.createCollection("audit_events");
dbTarget.audit_events.createIndex({ case_id: 1, timestamp: -1 });
dbTarget.audit_events.createIndex({ organization_id: 1, timestamp: -1 });

// 8. Policy Chunks Collection for Vector & Hybrid Search
dbTarget.createCollection("policy_chunks");
dbTarget.policy_chunks.createIndex({ organization_id: 1, brand: 1 });

print("--> [WarrantyRadar] Standard indexes created successfully.");

// Atlas Search & Vector Search Index Definitions
// Note: When running on MongoDB Atlas or Atlas Local container with Search engine enabled:
try {
  dbTarget.policy_chunks.createSearchIndex(
    "vector_index",
    "vectorSearch",
    {
      fields: [
        {
          type: "vector",
          path: "embedding",
          numDimensions: 384,
          similarity: "cosine"
        },
        {
          type: "filter",
          path: "organization_id"
        },
        {
          type: "filter",
          path: "brand"
        }
      ]
    }
  );
  print("--> [WarrantyRadar] Search index 'vector_index' (384 dimensions) created.");
} catch (e) {
  print("--> [WarrantyRadar] Note: Search index creation notice (if Atlas Search is initializing): " + e.message);
}

try {
  dbTarget.policy_chunks.createSearchIndex(
    "search_index",
    "search",
    {
      mappings: {
        dynamic: false,
        fields: {
          text: {
            type: "string",
            analyzer: "lucene.standard"
          },
          clause_ref: {
            type: "string",
            analyzer: "lucene.keyword"
          },
          brand: {
            type: "string",
            analyzer: "lucene.keyword"
          }
        }
      }
    }
  );
  print("--> [WarrantyRadar] Search index 'search_index' (BM25) created.");
} catch (e) {
  print("--> [WarrantyRadar] Note: Search index creation notice: " + e.message);
}
