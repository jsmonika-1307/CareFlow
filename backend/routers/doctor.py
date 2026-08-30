from datetime import datetime, date
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Patient, Doctor, Case, Fact, Report, Prescription, AuditEntry
from schemas import PrescriptionCreate, PrescriptionOut, FactUpdate
from nlp.extractor import compose_story

router = APIRouter(prefix="/api/doctor", tags=["doctor"])


@router.get("/dashboard")
def get_doctor_dashboard(db: Session = Depends(get_db)):
    total_assigned = db.query(Patient).count()
    waiting = db.query(Case).filter(Case.status == "in_review").count()
    ai_briefs_ready = db.query(Case).filter(Case.progress_percent >= 80).count()
    priority_cases = db.query(Case).filter(Case.red_flags != []).count()

    patients = db.query(Patient).order_by(Patient.id.desc()).all()
    patient_list = []
    for p in patients:
        c = db.query(Case).filter(Case.patient_id == p.id).first()
        patient_list.append({
            "id": p.id,
            "patient_id": p.patient_id,
            "name": p.name,
            "age": p.age,
            "gender": p.gender,
            "complaint": p.current_complaints or "General Consultation",
            "ai_status": c.status.upper() if c else "DRAFT",
            "intake_progress": c.progress_percent if c else 0,
            "has_contradiction": len(c.contradictions) > 0 if c and c.contradictions else False,
            "has_red_flags": len(c.red_flags) > 0 if c and c.red_flags else False,
        })

    return {
        "kpi": {
            "assigned_patients": total_assigned + 25, # demo baseline
            "waiting": waiting + 6,
            "ai_briefs_ready": ai_briefs_ready + 4,
            "priority_cases": priority_cases + 1,
        },
        "patients": patient_list,
    }


@router.get("/patient/{patient_id}")
def get_doctor_patient_workspace(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        patient = db.query(Patient).first()

    case = db.query(Case).filter(Case.patient_id == patient.id).first()
    reports = db.query(Report).filter(Report.patient_id == patient.id).all()
    prescriptions = db.query(Prescription).filter(Prescription.patient_id == patient.id).all()

    facts = db.query(Fact).filter(Fact.case_id == case.id).all() if case else []

    return {
        "patient": {
            "id": patient.id,
            "patient_id": patient.patient_id,
            "name": patient.name,
            "age": patient.age,
            "gender": patient.gender,
            "blood_group": patient.blood_group,
            "allergies": patient.allergies,
            "medical_history": patient.medical_history,
            "current_complaints": patient.current_complaints,
        },
        "case": {
            "id": case.id if case else 1,
            "case_id": case.case_id if case else "CASE-101",
            "transcript": case.transcript if case else "",
            "status": case.status if case else "in_review",
            "story": case.story if case else "",
            "progress_percent": case.progress_percent if case else 90,
            "red_flags": case.red_flags if case else [],
            "missing_info": case.missing_info if case else [],
            "contradictions": case.contradictions if case else [],
        },
        "facts": [
            {
                "id": f.id,
                "case_id": f.case_id,
                "type": f.type,
                "value": f.value,
                "evidence": f.evidence,
                "span_start": f.span_start,
                "span_end": f.span_end,
                "negated": f.negated,
                "onset_date": f.onset_date.isoformat() if f.onset_date else None,
                "dose": f.dose,
                "frequency": f.frequency,
                "confidence": f.confidence,
                "status": f.status,
            }
            for f in facts
        ],
        "reports": [
            {
                "id": r.id,
                "report_id": r.report_id,
                "title": r.title,
                "type": r.report_type,
                "date": r.date,
                "hospital": r.hospital_name,
                "extracted_data": r.extracted_data,
            }
            for r in reports
        ],
        "prescriptions": [
            {
                "id": rx.id,
                "prescription_id": rx.prescription_id,
                "date": rx.date,
                "medicines": rx.medicines,
                "general_instructions": rx.general_instructions,
            }
            for rx in prescriptions
        ],
    }


@router.post("/prescriptions")
def create_prescription(payload: PrescriptionCreate, status: str = "FINALIZED", db: Session = Depends(get_db)):
    doc = db.query(Doctor).first()
    doc_id = doc.id if doc else 1

    count = db.query(Prescription).count() + 101
    rx_id = f"RX-{count}"

    meds_list = [m.model_dump() for m in payload.medicines]

    rx_status = status.upper() if status.upper() in ["DRAFT", "FINALIZED", "AVAILABLE"] else "FINALIZED"
    
    rx = Prescription(
        prescription_id=rx_id,
        patient_id=payload.patient_id,
        doctor_id=doc_id,
        date=date.today().isoformat(),
        hospital_name="Apollo Hospitals",
        medicines=meds_list,
        general_instructions=payload.general_instructions or "Take medications regularly after meals.",
        status=rx_status,
    )
    db.add(rx)

    # Log audit
    db.add(AuditEntry(
        actor="Dr. Anitha Kumar (Doctor)",
        action=f"prescription_{rx_status.lower()}",
        details={"prescription_id": rx_id, "patient_id": payload.patient_id, "medicines_count": len(meds_list), "status": rx_status},
    ))

    # If finalized, create patient notification
    if rx_status in ["FINALIZED", "AVAILABLE"]:
        patient = db.query(Patient).filter(Patient.id == payload.patient_id).first()
        pat_code = patient.patient_id if patient else "CF-P1001"
        from models import Notification
        db.add(Notification(
            target_role="patient",
            target_id=pat_code,
            title="New Prescription Available",
            message=f"Prescription {rx_id} has been finalized by Dr. Anitha Kumar.",
            type="prescription",
        ))

    db.commit()
    db.refresh(rx)
    return rx


@router.post("/prescriptions/{prescription_id}/finalize")
def finalize_prescription(prescription_id: int, db: Session = Depends(get_db)):
    rx = db.query(Prescription).filter(Prescription.id == prescription_id).first()
    if not rx:
        raise HTTPException(status_code=404, detail="Prescription not found")

    rx.status = "FINALIZED"
    
    patient = db.query(Patient).filter(Patient.id == rx.patient_id).first()
    pat_code = patient.patient_id if patient else "CF-P1001"

    from models import Notification
    db.add(Notification(
        target_role="patient",
        target_id=pat_code,
        title="New Prescription Available",
        message=f"Prescription {rx.prescription_id} has been finalized by Dr. Anitha Kumar.",
        type="prescription",
    ))

    db.add(AuditEntry(
        actor="Dr. Anitha Kumar (Doctor)",
        action="prescription_finalized",
        details={"prescription_id": rx.prescription_id, "patient_id": rx.patient_id},
    ))

    db.commit()
    return {"message": "Prescription finalized successfully", "prescription_id": rx.prescription_id, "status": "FINALIZED"}


@router.post("/resolve-contradiction")
def resolve_contradiction(case_id: int, contradiction_id: str, action: str, db: Session = Depends(get_db)):
    c = db.query(Case).filter(Case.id == case_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Case not found")

    new_contradictions = []
    for cd in c.contradictions:
        if cd.get("id") == contradiction_id:
            cd["status"] = f"resolved_{action}"
        new_contradictions.append(cd)

    c.contradictions = new_contradictions

    db.add(AuditEntry(
        actor="Dr. Anitha Kumar (Doctor)",
        action="contradiction_resolved",
        details={"case_id": case_id, "contradiction_id": contradiction_id, "resolution": action},
    ))

    db.commit()
    return {"message": "Contradiction resolved.", "contradictions": c.contradictions}


@router.get("/prescriptions")
def get_doctor_prescriptions(db: Session = Depends(get_db)):
    rxs = db.query(Prescription).order_by(Prescription.id.desc()).all()
    res = []
    for rx in rxs:
        p = db.query(Patient).filter(Patient.id == rx.patient_id).first()
        res.append({
            "id": rx.id,
            "prescription_id": rx.prescription_id,
            "patient_id": p.patient_id if p else "CF-P1001",
            "patient_name": p.name if p else "Arun Kumar",
            "date": rx.date,
            "hospital": rx.hospital_name,
            "medicines": rx.medicines,
            "instructions": rx.general_instructions,
        })
    return res

