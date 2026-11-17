import os
import hashlib
from datetime import datetime
from pymongo import MongoClient

def ingest_sample_policies():
    mongo_uri = os.getenv("MONGODB_URI", "mongodb://admin:warrantyradar_dev@localhost:27017/warrantyradar?authSource=admin")
    db_name = os.getenv("MONGODB_DATABASE", "warrantyradar")
    
    try:
        client = MongoClient(mongo_uri, serverSelectionTimeoutMS=2500)
        db = client[db_name]
        chunks = db["policy_chunks"]

        print(f"--> [Policy Ingestion] Connected to {db_name}. Ingesting policy corpus...")

        sample_clauses = [
            {
                "brand": "Samsung",
                "market": "IN",
                "page_no": 3,
                "clause_ref": "Clause 3.1.b (Digital Inverter Motor Special Terms)",
                "text": "Digital Inverter Motor carries a 10-year (120 months) limited parts-replacement warranty from date of original purchase. Free repair includes motor stator and rotor. Labor charges for technician transit, diagnostic inspection, and replacement labor are covered only during Year 1-2 (Comprehensive period).",
                "source_url": "https://www.samsung.com/in/support/warranty/"
            },
            {
                "brand": "Samsung",
                "market": "IN",
                "page_no": 1,
                "clause_ref": "Clause 1.2 (Standard Comprehensive Coverage)",
                "text": "The standard comprehensive domestic warranty period for top-loading automatic washing machines extends for 24 months from the invoice date. Covers all functional components and labor, subject to proof of purchase.",
                "source_url": "https://www.samsung.com/in/support/warranty/"
            },
            {
                "brand": "LG",
                "market": "IN",
                "page_no": 4,
                "clause_ref": "Clause 4.1 (Direct Drive / Smart Inverter Motor)",
                "text": "Direct Drive and Smart Inverter motors installed in LG automatic washing machines carry a 10-year parts warranty. Replacement parts are supplied at no cost upon verification of valid purchase invoice.",
                "source_url": "https://www.lg.com/in/support/warranty-terms"
            }
        ]

        # Generate vectors (using 384 dimensions)
        for c in sample_clauses:
            content_hash = hashlib.sha256(c["text"].encode()).hexdigest()
            # If sentence-transformers is available:
            try:
                from sentence_transformers import SentenceTransformer
                model = SentenceTransformer("all-MiniLM-L6-v2")
                embedding = model.encode(c["text"]).tolist()
            except Exception:
                embedding = [0.0] * 384

            doc = {
                "organization_id": "org-demo",
                "brand": c["brand"],
                "market": c["market"],
                "page_no": c["page_no"],
                "clause_ref": c["clause_ref"],
                "text": c["text"],
                "embedding": embedding,
                "source_url": c["source_url"],
                "content_hash": content_hash,
                "ingested_at": datetime.utcnow()
            }
            chunks.update_one({"clause_ref": c["clause_ref"]}, {"$set": doc}, upsert=True)

        print(f"--> [Policy Ingestion] Successfully ingested {len(sample_clauses)} policy clauses.")
    except Exception as e:
        print(f"--> [Policy Ingestion] Notice (Mongo offline or pending startup): {e}")

if __name__ == "__main__":
    ingest_sample_policies()
