from datetime import date, datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Case, Fact, Patient, AuditEntry
from schemas import ProcessRequest, ProcessResponse, FactOut
from nlp.extractor import extract
from config import settings

router = APIRouter(prefix="/api", tags=["process"])

def _log_audit(db: Session, action: str, details: dict):
    entry = AuditEntry(
        timestamp=datetime.utcnow(),
        actor=f"{settings.ACTOR_NAME} ({settings.ACTOR_ROLE})",
        action=action,
        details=details,
    )
    db.add(entry)

@router.post("/process", response_model=ProcessResponse)
def process_transcript(payload: ProcessRequest, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.id == payload.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    ref_date: date = payload.reference_date or settings.get_reference_date()
    extracted = extract(payload.transcript, ref_date)

    case = Case(patient_id=patient.id, transcript=payload.transcript, status="in_review")
    db.add(case)
    db.flush()

    fact_objs = []
    for ef in extracted:
        fact = Fact(
            case_id=case.id, type=ef.type, value=ef.value,
            evidence=ef.evidence, span_start=ef.span_start, span_end=ef.span_end,
            negated=ef.negated, onset_date=ef.onset_date,
            dose=ef.dose, frequency=ef.frequency,
            confidence=ef.confidence, status="pending",
        )
        db.add(fact)
        fact_objs.append(fact)

    db.flush()
    _log_audit(db, "extraction_run", {
        "case_id": case.id, "patient_id": patient.id,
        "patient_name": patient.name,
        "transcript_length": len(payload.transcript),
        "facts_extracted": len(extracted),
        "language": payload.language,
    })
    db.commit()
    db.refresh(case)
    for f in fact_objs:
        db.refresh(f)

    return ProcessResponse(
        case_id=case.id, patient_id=patient.id,
        facts=[FactOut.model_validate(f) for f in fact_objs],
        transcript=payload.transcript,
        message=f"Extracted {len(extracted)} clinical findings. Ready for review.",
    )
