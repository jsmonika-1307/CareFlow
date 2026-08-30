from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Case, Fact, AuditEntry
from schemas import CaseOut, FactOut, FactUpdate, FinalizeResponse
from nlp.extractor import compose_story
from config import settings

router = APIRouter(prefix="/api", tags=["cases"])

def _log_audit(db: Session, action: str, details: dict):
    db.add(AuditEntry(
        timestamp=datetime.utcnow(),
        actor=f"{settings.ACTOR_NAME} ({settings.ACTOR_ROLE})",
        action=action, details=details,
    ))

@router.get("/cases", response_model=List[CaseOut])
def list_cases(db: Session = Depends(get_db)):
    return db.query(Case).order_by(Case.created_at.desc()).all()

@router.get("/cases/{case_id}", response_model=CaseOut)
def get_case(case_id: int, db: Session = Depends(get_db)):
    case = db.query(Case).filter(Case.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    return case

@router.patch("/cases/{case_id}/facts/{fact_id}", response_model=FactOut)
def update_fact(case_id: int, fact_id: int, payload: FactUpdate, db: Session = Depends(get_db)):
    fact = db.query(Fact).filter(Fact.id == fact_id, Fact.case_id == case_id).first()
    if not fact:
        raise HTTPException(status_code=404, detail="Fact not found")

    old_status = fact.status
    changes = {}

    if payload.status is not None:
        fact.status = payload.status
        changes["status"] = {"from": old_status, "to": payload.status}
    if payload.value is not None:
        fact.value = payload.value
        fact.confidence = 1.0
        fact.status = "approved"
        changes["value"] = payload.value
        changes["auto_approved"] = True
    if payload.dose is not None:
        fact.dose = payload.dose
        changes["dose"] = payload.dose
    if payload.frequency is not None:
        fact.frequency = payload.frequency
        changes["frequency"] = payload.frequency
    if payload.onset_date is not None:
        fact.onset_date = payload.onset_date
        changes["onset_date"] = str(payload.onset_date)

    action = "fact_edited" if payload.value is not None else f"fact_{fact.status}"
    _log_audit(db, action, {
        "case_id": case_id, "fact_id": fact_id,
        "fact_value": fact.value, "fact_type": fact.type, "changes": changes,
    })
    db.commit()
    db.refresh(fact)
    return FactOut.model_validate(fact)

@router.post("/finalize/{case_id}", response_model=FinalizeResponse)
def finalize_case(case_id: int, db: Session = Depends(get_db)):
    case = db.query(Case).filter(Case.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    if case.status == "verified":
        raise HTTPException(status_code=400, detail="Case already verified")

    pending = [f for f in case.facts if f.status == "pending"]
    if pending:
        raise HTTPException(status_code=400, detail=f"{len(pending)} facts still pending review.")

    approved_facts = [f for f in case.facts if f.status == "approved"]
    facts_as_dicts = [{
        "type": f.type, "value": f.value, "negated": f.negated,
        "onset_date": f.onset_date.isoformat() if f.onset_date else None,
        "dose": f.dose, "frequency": f.frequency,
    } for f in approved_facts]

    patient_name = case.patient.name if case.patient else "Unknown"
    story = compose_story(facts_as_dicts, patient_name)
    case.story = story
    case.status = "verified"
    case.updated_at = datetime.utcnow()

    _log_audit(db, "case_finalized", {
        "case_id": case_id, "patient_name": patient_name,
        "approved_facts": len(approved_facts),
        "rejected_facts": len([f for f in case.facts if f.status == "rejected"]),
    })
    db.commit()
    return FinalizeResponse(case_id=case.id, status="verified", story=story)
