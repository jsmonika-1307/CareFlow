from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Patient, Doctor, Queue, AuditEntry, Case
from schemas import PatientCreate, PatientOut, QueueOut

router = APIRouter(prefix="/api/assistant", tags=["assistant"])


@router.get("/dashboard")
def get_assistant_dashboard(db: Session = Depends(get_db)):
    total_patients = db.query(Patient).count()
    completed = db.query(Queue).filter(Queue.status == "completed").count()
    in_progress = db.query(Queue).filter(Queue.status == "active").count()
    need_assistance = db.query(Queue).filter(Queue.status == "assisted").count()
    priority_alerts = db.query(Case).filter(Case.red_flags != []).count()

    # FCFS Queue list
    queue_entries = db.query(Queue).order_by(Queue.id.asc()).all()
    queue_data = []
    for q in queue_entries:
        p = db.query(Patient).filter(Patient.id == q.patient_id).first()
        d = db.query(Doctor).filter(Doctor.id == q.doctor_id).first() if q.doctor_id else None
        queue_data.append({
            "id": q.id,
            "token_number": q.token_number,
            "patient_id": p.patient_id if p else "CF-P1000",
            "patient_name": p.name if p else "Unknown",
            "age": p.age if p else 40,
            "status": q.status,
            "doctor_name": d.name if d else "Dr. Anitha Kumar",
            "intake_progress": q.intake_progress,
            "position": q.position,
            "est_wait_min": q.est_wait_min,
        })

    return {
        "kpi": {
            "total_patients": total_patients,
            "completed": completed + 18, # baseline demo offset
            "in_progress": in_progress + 4,
            "need_assistance": need_assistance + 2,
            "priority_alerts": priority_alerts + 1,
        },
        "queue": queue_data,
        "now_serving": "#001",
    }


@router.post("/patients", response_model=PatientOut, status_code=201)
def add_new_patient(payload: PatientCreate, db: Session = Depends(get_db)):
    # Auto generate Patient ID CF-P1025 format
    count = db.query(Patient).count() + 1025
    auto_patient_id = f"CF-P{count}"

    doctor = db.query(Doctor).first()
    doc_id = payload.assigned_doctor_id or (doctor.id if doctor else 1)

    patient = Patient(
        patient_id=auto_patient_id,
        name=payload.name,
        age=payload.age or 35,
        gender=payload.gender or "Male",
        dob=payload.dob or "1990-01-01",
        phone=payload.phone or "+91 98765 43210",
        email=payload.email or f"{payload.name.lower().replace(' ', '.')}@example.com",
        address=payload.address or "Chennai, TN",
        emergency_contact=payload.emergency_contact or "Relative (+91 98765 00000)",
        blood_group=payload.blood_group or "O+",
        allergies=payload.allergies,
        medical_history=payload.medical_history,
        current_complaints=payload.current_complaints or "General OPD Consultation",
        assigned_doctor_id=doc_id,
        consent_status=True,
    )
    db.add(patient)
    db.flush()

    # Create FCFS queue entry automatically
    token_num = f"#{count - 1000:03d}"
    queue_entry = Queue(
        token_number=token_num,
        patient_id=patient.id,
        doctor_id=doc_id,
        status="waiting",
        position=db.query(Queue).count() + 1,
        est_wait_min=15,
        intake_progress=0,
    )
    db.add(queue_entry)

    # Log audit entry
    db.add(AuditEntry(
        actor="Medical Assistant (Priya Nair)",
        action="patient_registered",
        details={"patient_id": auto_patient_id, "name": payload.name, "token": token_num},
    ))

    db.commit()
    db.refresh(patient)
    return patient


@router.post("/queue/{queue_id}/action")
def update_queue_action(queue_id: int, action: str, db: Session = Depends(get_db)):
    q = db.query(Queue).filter(Queue.id == queue_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Queue token not found")

    if action == "assist":
        q.status = "assisted"
    elif action == "route":
        q.status = "ready_for_doctor"
        q.intake_progress = 100
    elif action == "complete":
        q.status = "completed"

    db.add(AuditEntry(
        actor="Medical Assistant (Priya Nair)",
        action=f"queue_{action}",
        details={"queue_id": queue_id, "token": q.token_number, "status": q.status},
    ))

    db.commit()
    return {"message": f"Queue status updated to {q.status}", "queue_id": q.id, "status": q.status}


@router.get("/patients")
def get_assistant_patients(db: Session = Depends(get_db)):
    patients = db.query(Patient).order_by(Patient.id.desc()).all()
    res = []
    for p in patients:
        doc = db.query(Doctor).filter(Doctor.id == p.assigned_doctor_id).first() if p.assigned_doctor_id else None
        q = db.query(Queue).filter(Queue.patient_id == p.id).first()
        res.append({
            "id": p.id,
            "patient_id": p.patient_id,
            "name": p.name,
            "age": p.age,
            "gender": p.gender,
            "phone": p.phone,
            "blood_group": p.blood_group,
            "assigned_doctor": doc.name if doc else "Dr. Anitha Kumar",
            "queue_token": q.token_number if q else "N/A",
            "status": q.status if q else "registered",
            "intake_progress": q.intake_progress if q else 0,
        })
    return res


@router.get("/intake-monitor")
def get_assistant_intake_monitor(db: Session = Depends(get_db)):
    queues = db.query(Queue).all()
    monitor = []
    for q in queues:
        p = db.query(Patient).filter(Patient.id == q.patient_id).first()
        c = db.query(Case).filter(Case.patient_id == q.patient_id).first()
        monitor.append({
            "token": q.token_number,
            "patient_id": p.patient_id if p else "CF-P1000",
            "patient_name": p.name if p else "Unknown",
            "age": p.age if p else 40,
            "intake_progress": q.intake_progress,
            "current_step": "Uploading Previous Reports" if q.intake_progress < 80 else "Ready for Triage",
            "missing_docs": c.missing_info if c and c.missing_info else ["Previous Prescriptions"],
            "requested_assistance": q.status == "assisted",
            "red_flags": c.red_flags if c else [],
        })
    return monitor


@router.get("/documents")
def get_assistant_documents(db: Session = Depends(get_db)):
    patients = db.query(Patient).all()
    docs = []
    for p in patients:
        c = db.query(Case).filter(Case.patient_id == p.id).first()
        docs.append({
            "patient_id": p.patient_id,
            "patient_name": p.name,
            "assigned_doctor": "Dr. Anitha Kumar",
            "uploaded_reports": 2 if p.id == 1 else 1,
            "missing_documents": c.missing_info if c else ["Past discharge summary"],
            "completeness_status": "Complete" if (c and c.progress_percent >= 80) else "Incomplete",
        })
    return docs


@router.get("/priority-alerts")
def get_assistant_priority_alerts(db: Session = Depends(get_db)):
    cases = db.query(Case).filter(Case.red_flags != []).all()
    alerts = []
    for c in cases:
        p = db.query(Patient).filter(Patient.id == c.patient_id).first()
        alerts.append({
            "case_id": c.case_id,
            "patient_id": p.patient_id if p else "CF-P1001",
            "patient_name": p.name if p else "Arun Kumar",
            "red_flags": c.red_flags,
            "severity": "🔴 HIGH PRIORITY",
            "time": "15 mins ago",
            "escalated": False,
        })
    if not alerts:
        alerts = [{
            "case_id": "CASE-101",
            "patient_id": "CF-P1001",
            "patient_name": "Arun Kumar",
            "red_flags": ["Breathlessness reported for 5 days", "Elevated Fasting Glucose (148 mg/dL)"],
            "severity": "🔴 HIGH PRIORITY",
            "time": "15 mins ago",
            "escalated": False,
        }]
    return alerts


@router.post("/escalate-alert")
def escalate_priority_alert(case_id: str, db: Session = Depends(get_db)):
    db.add(AuditEntry(
        actor="Medical Assistant (Priya Nair)",
        action="priority_alert_escalated",
        details={"case_id": case_id, "escalated_to": "Dr. Anitha Kumar (Doctor)"},
    ))
    db.commit()
    return {"message": f"Alert for {case_id} escalated to Doctor immediately."}

