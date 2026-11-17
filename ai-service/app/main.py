from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import health, ocr, embed, retrieve, narrative

app = FastAPI(
    title="WarrantyRadar AI Service",
    description="OCR, 384-dim Vector Embeddings, Hybrid $rankFusion Retrieval & Narrative Drafting",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(ocr.router)
app.include_router(embed.router)
app.include_router(retrieve.router)
app.include_router(narrative.router)

@app.on_event("startup")
async def startup_event():
    print("--> [WarrantyRadar AI] Service started. Embedding dimensions: 384. Hybrid Search ready.")
