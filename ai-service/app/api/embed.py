from fastapi import APIRouter
from pydantic import BaseModel
from typing import List

router = APIRouter()

_embed_model = None

def get_embed_model():
    global _embed_model
    if _embed_model is None:
        try:
            from sentence_transformers import SentenceTransformer
            _embed_model = SentenceTransformer("all-MiniLM-L6-v2")
        except Exception:
            _embed_model = "MOCK"
    return _embed_model

class EmbedRequest(BaseModel):
    texts: List[str]

class EmbedResponse(BaseModel):
    embeddings: List[List[float]]
    dimensions: int

@router.post("/internal/v1/embed", response_model=EmbedResponse)
def generate_embeddings(req: EmbedRequest):
    model = get_embed_model()
    vectors = []
    
    if model != "MOCK":
        raw = model.encode(req.texts)
        for vec in raw:
            vectors.append(vec.tolist())
    else:
        # Generate deterministic mock 384-dimensional vectors
        import hashlib
        import math
        for t in req.texts:
            h = int(hashlib.md5(t.encode()).hexdigest(), 16)
            vec = [(math.sin(h + i) / 2.0) for i in range(384)]
            vectors.append(vec)

    return EmbedResponse(embeddings=vectors, dimensions=384)
