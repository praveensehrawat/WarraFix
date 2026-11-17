from fastapi import APIRouter

router = APIRouter()

@router.get("/health")
def health():
    return {
        "status": "UP",
        "service": "warrantyradar-ai",
        "version": "1.0.0",
        "embedding_dimensions": 384,
        "embedding_model": "all-MiniLM-L6-v2",
        "ocr_engine": "PaddleOCR-v3.7.0"
    }
