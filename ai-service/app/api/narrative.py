from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Dict, Any
from app.config import settings

router = APIRouter()

class NarrativeRequest(BaseModel):
    case_number: str
    brand: str
    model: str
    result_status: str
    findings: List[Dict[str, Any]]
    sources: List[str]
    unknowns: List[str]

class NarrativeResponse(BaseModel):
    narrative: str
    model_used: str
    disclaimer: str

@router.post("/internal/v1/draft-report-narrative", response_model=NarrativeResponse)
def draft_report_narrative(req: NarrativeRequest):
    narrative = ""
    model_used = "deterministic-template"

    if settings.xai_api_key:
        try:
            from openai import OpenAI
            client = OpenAI(
                api_key=settings.xai_api_key,
                base_url="https://api.x.ai/v1"
            )
            response = client.chat.completions.create(
                model="grok-4-1-fast",
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "You draft evidence summaries for Indian independent appliance repair technicians. "
                            "Use ONLY the provided facts and sources. Do not add outside assumptions. "
                            "Do not state or imply OEM warranty approval or certification. "
                            "Always reference the specific clauses. Clearly call out any missing facts."
                        )
                    },
                    {
                        "role": "user",
                        "content": (
                            f"Case Number: {req.case_number}\n"
                            f"Device: {req.brand} {req.model}\n"
                            f"Result State: {req.result_status}\n"
                            f"Findings: {req.findings}\n"
                            f"Sources: {req.sources}\n"
                            f"Unknowns: {req.unknowns}"
                        )
                    }
                ],
                temperature=0.1
            )
            narrative = response.choices[0].message.content
            model_used = "grok-4-1-fast"
        except Exception as e:
            print(f"Grok API call fallback: {e}")

    if not narrative:
        # Deterministic auditable narrative template
        findings_str = "; ".join([f"{f.get('component', 'Item')}: {f.get('reason', '')}" for f in req.findings])
        unknowns_str = "; ".join(req.unknowns) if req.unknowns else "None reported"
        narrative = (
            f"Case #{req.case_number} for {req.brand} ({req.model}) was reconciled against published manufacturer warranty policies. "
            f"Evaluated Status: {req.result_status}. "
            f"Deterministic Policy Findings: {findings_str}. "
            f"Unresolved / Required Actions: {unknowns_str}. "
            f"Note: This summary represents an evidence reconciliation based on technician-verified facts. It is not an OEM authorization."
        )

    return NarrativeResponse(
        narrative=narrative,
        model_used=model_used,
        disclaimer="AI-drafted summary strictly grounded on technician-verified facts. Not an authoritative OEM decision."
    )
