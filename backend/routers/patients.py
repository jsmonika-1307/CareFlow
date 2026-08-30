from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Patient, Appointment, Report, Prescription, Doctor, Hospital, Case, Fact

router = APIRouter(prefix="/api/patient", tags=["patient"])


@router.get("/overview")
def get_patient_overview(patient_code: str = "CF-P1001", db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.patient_id == patient_code).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient record not found")

    # Next upcoming appointment
    next_apt = (
        db.query(Appointment)
        .filter(Appointment.patient_id == patient.id, Appointment.status == "Upcoming")
        .first()
    )

    # Latest report
    latest_report = (
        db.query(Report)
        .filter(Report.patient_id == patient.id)
        .order_by(Report.id.desc())
        .first()
    )

    # Latest prescription
    latest_rx = (
        db.query(Prescription)
        .filter(Prescription.patient_id == patient.id, Prescription.status != "DRAFT")
        .order_by(Prescription.id.desc())
        .first()
    )

    # Assigned doctor
    assigned_doc = (
        db.query(Doctor).filter(Doctor.id == patient.assigned_doctor_id).first()
        if patient.assigned_doctor_id else None
    )

    return {
        "patient": {
            "id": patient.id,
            "patient_id": patient.patient_id,
            "name": patient.name,
            "age": patient.age or 30,
            "gender": patient.gender or "Not Specified",
            "blood_group": patient.blood_group or "O+",
            "allergies": patient.allergies or [],
            "hospital_name": "Apollo Hospitals",
            "consent_status": patient.consent_status,
        },
        "next_appointment": {
            "appointment_id": next_apt.appointment_id,
            "doctor": assigned_doc.name if assigned_doc else "Dr. Anitha Kumar",
            "hospital": "Apollo Hospitals",
            "date": next_apt.date,
            "time": next_apt.time,
            "reason": next_apt.reason,
        } if next_apt else None,
        "latest_report": {
            "report_id": latest_report.report_id,
            "title": latest_report.title,
            "type": latest_report.report_type,
            "date": latest_report.date,
            "hospital": latest_report.hospital_name,
            "extracted_data": latest_report.extracted_data,
        } if latest_report else None,
        "latest_prescription": {
            "prescription_id": latest_rx.prescription_id,
            "date": latest_rx.date,
            "hospital": latest_rx.hospital_name,
            "medicines": latest_rx.medicines,
            "general_instructions": latest_rx.general_instructions,
        } if latest_rx else None,
        "current_doctor": {
            "name": assigned_doc.name if assigned_doc else "Dr. Anitha Kumar",
            "specialization": assigned_doc.specialization if assigned_doc else "General Medicine",
            "hospital": assigned_doc.hospital_name if assigned_doc else "Apollo Hospitals",
        },
    }


@router.get("/history")
def get_patient_history(patient_code: str = "CF-P1001", db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.patient_id == patient_code).first()
    if not patient:
        return {"timeline": []}

    if patient.patient_id == "CF-P1001":
        return {
            "timeline": [
                {"year": "2023", "event": "Diabetes Diagnosed", "hospital": "Apollo Hospitals", "doctor": "Dr. Anitha Kumar", "details": "Diagnosed with Type 2 Diabetes. Prescribed Metformin 500mg."},
                {"year": "2024", "event": "Hypertension Medication Started", "hospital": "Apollo Hospitals", "doctor": "Dr. Anitha Kumar", "details": "Started Amlodipine 5mg for elevated BP."},
                {"year": "2025", "event": "Routine Medical Checkup", "hospital": "Apollo Lab", "doctor": "Dr. Anitha Kumar", "details": "HbA1c test completed. Glucose levels controlled."},
                {"year": "2026", "event": "Current OPD Consultation", "hospital": "Apollo Hospitals", "doctor": "Dr. Anitha Kumar", "details": "Breathlessness & fever reported. AI Intake and evidence review completed."},
            ]
        }
    
    # Dynamic history for registered patient
    events = []
    if patient.medical_history:
        for item in patient.medical_history:
            events.append({"year": "2026", "event": item, "hospital": "Apollo Hospitals", "doctor": "Dr. Anitha Kumar", "details": "Recorded during registration."})
    return {"timeline": events}


@router.get("/reports")
def get_patient_reports(patient_code: str = "CF-P1001", db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.patient_id == patient_code).first()
    if not patient:
        return []
    reports = db.query(Report).filter(Report.patient_id == patient.id).all()
    return reports


@router.get("/prescriptions")
def get_patient_prescriptions(patient_code: str = "CF-P1001", db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.patient_id == patient_code).first()
    if not patient:
        return []
    # Do not show DRAFT prescriptions to patients
    prescriptions = (
        db.query(Prescription)
        .filter(Prescription.patient_id == patient.id, Prescription.status != "DRAFT")
        .order_by(Prescription.id.desc())
        .all()
    )
    return prescriptions


@router.get("/notifications")
def get_patient_notifications(patient_code: str = "CF-P1001", db: Session = Depends(get_db)):
    from models import Notification
    db_notifs = (
        db.query(Notification)
        .filter((Notification.target_id == patient_code) | (Notification.target_role == "patient") | (Notification.target_role == "all"))
        .order_by(Notification.created_at.desc())
        .all()
    )
    if db_notifs:
        return [
            {
                "id": n.id,
                "title": n.title,
                "message": n.message,
                "time": n.created_at.strftime("%I:%M %p, %d %b"),
                "type": n.type,
                "read": n.is_read,
            }
            for n in db_notifs
        ]
    return [
        {
            "id": 1,
            "title": "Doctor Finalized Prescription",
            "message": "Dr. Anitha Kumar finalized your prescription Rx #RX-101 (Paracetamol, Metformin, Amlodipine).",
            "time": "10 mins ago",
            "type": "prescription",
            "read": False
        },
        {
            "id": 2,
            "title": "Upcoming OPD Appointment",
            "message": "Reminder: Appointment with Dr. Anitha Kumar today at 10:30 AM in Apollo Hospitals.",
            "time": "1 hour ago",
            "type": "appointment",
            "read": False
        },
        {
            "id": 3,
            "title": "Lab Report OCR Extraction Ready",
            "message": "Complete Blood Count (CBC) report analyzed by AI. AI-extracted findings ready for doctor verification.",
            "time": "2 hours ago",
            "type": "report",
            "read": True
        }
    ]


@router.get("/health-story")
def get_patient_health_story(patient_code: str = "CF-P1001", db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.patient_id == patient_code).first()
    if not patient:
        return {"story_nodes": []}

    case = db.query(Case).filter(Case.patient_id == patient.id).first()
    rx = db.query(Prescription).filter(Prescription.patient_id == patient.id, Prescription.status != "DRAFT").order_by(Prescription.id.desc()).first()

    if patient.patient_id == "CF-P1001":
        return {
            "story_nodes": [
                {"type": "PATIENT VOICE", "tag": "PATIENT", "text": case.transcript if case else "I have had difficulty breathing for 5 days.", "time": "26 Aug 2026"},
                {"type": "LAB REPORT", "tag": "REPORT", "text": "CBC Report: Hemoglobin 10.2 g/dL (LOW), Fasting Glucose 148 mg/dL (HIGH).", "time": "26 Aug 2026"},
                {"type": "CONTRADICTION DETECTED", "tag": "AI", "text": "⚠ Contradiction resolved: Penicillin allergy confirmed from hospital archives.", "time": "26 Aug 2026"},
                {"type": "DOCTOR VERIFICATION", "tag": "DOCTOR", "text": case.story if case and case.story else "Patient presents with Breathlessness (onset 5 days ago) and Fever. Denies Vomiting. Verified by Dr. Anitha Kumar.", "time": "26 Aug 2026"},
                {"type": "PRESCRIPTION ISSUED", "tag": "PRESCRIPTION", "text": f"Prescribed Paracetamol 500mg, Metformin 500mg, Amlodipine 5mg under Rx #{rx.prescription_id if rx else 'RX-101'}.", "time": "26 Aug 2026"},
            ]
        }

    nodes = [
        {"type": "ACCOUNT INITIALIZED", "tag": "PATIENT", "text": f"Account registered for {patient.name} ({patient.patient_id}). Consent granted for AI workflow.", "time": "Today"}
    ]
    if case and case.transcript:
        nodes.append({"type": "PATIENT VOICE", "tag": "PATIENT", "text": case.transcript, "time": "Today"})
    if case and case.story:
        nodes.append({"type": "DOCTOR VERIFICATION", "tag": "DOCTOR", "text": case.story, "time": "Today"})
    if rx:
        nodes.append({"type": "PRESCRIPTION ISSUED", "tag": "PRESCRIPTION", "text": f"Rx #{rx.prescription_id} issued by Dr. Anitha Kumar.", "time": rx.date})

    return {"story_nodes": nodes}


@router.get("/appointments")
def get_patient_appointments(patient_code: str = "CF-P1001", db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.patient_id == patient_code).first()
    if not patient:
        return {"upcoming": [], "past": []}
    apts = db.query(Appointment).filter(Appointment.patient_id == patient.id).order_by(Appointment.id.desc()).all()
    upcoming = []
    past = []
    for a in apts:
        doc = db.query(Doctor).filter(Doctor.id == a.doctor_id).first()
        hosp = db.query(Hospital).filter(Hospital.id == a.hospital_id).first() if a.hospital_id else None
        item = {
            "id": a.id,
            "appointment_id": a.appointment_id,
            "doctor": doc.name if doc else "Dr. Anitha Kumar",
            "specialization": doc.specialization if doc else "General Medicine",
            "hospital": hosp.hospital_name if hosp else "Apollo Hospitals",
            "date": a.date,
            "time": a.time,
            "status": a.status,
            "reason": a.reason or "Routine Checkup",
        }
        if a.status == "Upcoming":
            upcoming.append(item)
        else:
            past.append(item)
    return {"upcoming": upcoming, "past": past}


@router.post("/appointments/book")
def book_patient_appointment(patient_code: str = "CF-P1001", doctor_id: int = 1, date_str: str = "2026-08-30", time_str: str = "11:00 AM", reason: str = "Follow-up", db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.patient_id == patient_code).first()
    pid = patient.id if patient else 1
    count = db.query(Appointment).count() + 103
    apt = Appointment(
        appointment_id=f"APT-{count}",
        patient_id=pid,
        doctor_id=doctor_id,
        hospital_id=1,
        date=date_str,
        time=time_str,
        status="Upcoming",
        reason=reason,
    )
    db.add(apt)
    db.commit()
    db.refresh(apt)
    return {"message": "Appointment booked successfully", "appointment": apt.appointment_id}


@router.post("/appointments/{appointment_id}/cancel")
def cancel_patient_appointment(appointment_id: int, db: Session = Depends(get_db)):
    apt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not apt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    apt.status = "Cancelled"
    db.commit()
    return {"message": "Appointment cancelled successfully"}


@router.get("/doctors")
def get_patient_doctors(db: Session = Depends(get_db)):
    docs = db.query(Doctor).all()
    return [
        {
            "id": d.id,
            "doctor_id": d.doctor_id,
            "name": d.name,
            "specialization": d.specialization,
            "department": d.department,
            "hospital": d.hospital_name,
            "contact": d.contact,
            "next_appointment": "Today, 10:30 AM" if d.id == 1 else "Tomorrow, 02:00 PM"
        }
        for d in docs
    ]


@router.get("/hospitals")
def get_patient_hospitals(db: Session = Depends(get_db)):
    hosps = db.query(Hospital).all()
    return [
        {
            "id": h.id,
            "hospital_id": h.hospital_id,
            "name": h.hospital_name,
            "location": h.location,
            "department": h.department,
            "visit_history": ["26 Aug 2026 — General OPD", "15 Aug 2026 — Lab Test"],
            "is_current": h.id == 1
        }
        for h in hosps
    ]


@router.get("/notifications")
def get_patient_notifications(patient_code: str = "CF-P1001", db: Session = Depends(get_db)):
    return [
        {
            "id": 1,
            "title": "Doctor Finalized Prescription",
            "message": "Dr. Anitha Kumar finalized your prescription Rx #RX-101 (Paracetamol, Metformin, Amlodipine).",
            "time": "10 mins ago",
            "type": "prescription",
            "read": False
        },
        {
            "id": 2,
            "title": "Upcoming OPD Appointment",
            "message": "Reminder: Appointment with Dr. Anitha Kumar today at 10:30 AM in Apollo Hospitals.",
            "time": "1 hour ago",
            "type": "appointment",
            "read": False
        },
        {
            "id": 3,
            "title": "Lab Report OCR Extraction Ready",
            "message": "Complete Blood Count (CBC) report analyzed by AI. AI-extracted findings ready for doctor verification.",
            "time": "2 hours ago",
            "type": "report",
            "read": True
        }
    ]

