"""
CareFlow AI — Seed Data for Multi-Role Clinical Platform demo.
Seeds Demo Users (CF-P1001, CF-A1001, CF-D1001), Patients, Doctors, Assistants,
Hospitals, Queue Tokens, Appointments, Reports, Prescriptions, Cases & Audit Entries.
"""

from datetime import datetime, timedelta, date
from sqlalchemy.orm import Session
from models import (
    User, Patient, Doctor, MedicalAssistant, Hospital,
    Queue, Appointment, Report, Prescription, Case, Fact, AuditEntry, Notification
)

TODAY = date.today()
TODAY_STR = TODAY.isoformat()


def _days_ago(n):
    return datetime.utcnow() - timedelta(days=n)


def seed(db: Session):
    # If users exist, skip
    if db.query(User).count() > 0:
        return

    print("[INFO] Seeding database with CareFlow AI multi-role datasets...")

    # ── 1. Create Users ───────────────────────────────────────────────
    u_patient = User(
        user_code="CF-P1001",
        name="Arun Kumar",
        email="arun.kumar@careflow.ai",
        role="patient",
        password_hash="password123",
    )
    u_assistant = User(
        user_code="CF-A1001",
        name="Priya Nair",
        email="priya.assistant@careflow.ai",
        role="assistant",
        password_hash="password123",
    )
    u_doctor = User(
        user_code="CF-D1001",
        name="Dr. Anitha Kumar",
        email="dr.anitha@careflow.ai",
        role="doctor",
        password_hash="password123",
    )
    db.add_all([u_patient, u_assistant, u_doctor])
    db.flush()

    # ── 2. Create Hospital ─────────────────────────────────────────────
    hosp1 = Hospital(
        hospital_id="HOSP-01",
        hospital_name="Apollo Hospitals",
        location="Chennai",
        department="General Medicine",
    )
    hosp2 = Hospital(
        hospital_id="HOSP-02",
        hospital_name="Government General Hospital",
        location="Chennai",
        department="Pulmonology",
    )
    db.add_all([hosp1, hosp2])
    db.flush()

    # ── 3. Create Doctor & Assistant ──────────────────────────────────
    doc1 = Doctor(
        doctor_id="CF-D1001",
        name="Dr. Anitha Kumar",
        specialization="General Medicine & Internal Care",
        department="General Medicine",
        hospital_name="Apollo Hospitals",
        contact="+91 98765 43210",
        user_id=u_doctor.id,
    )
    doc2 = Doctor(
        doctor_id="CF-D1002",
        name="Dr. Ravi Shastri",
        specialization="Pulmonology",
        department="Pulmonology",
        hospital_name="Government General Hospital",
        contact="+91 98765 12345",
    )
    db.add_all([doc1, doc2])

    asst1 = MedicalAssistant(
        assistant_id="CF-A1001",
        name="Priya Nair",
        department="OPD Triage & Patient Flow",
        hospital_name="Apollo Hospitals",
        user_id=u_assistant.id,
    )
    db.add(asst1)
    db.flush()

    # ── 4. Create Patients ─────────────────────────────────────────────
    p1 = Patient(
        patient_id="CF-P1001",
        name="Arun Kumar",
        age=54,
        gender="Male",
        dob="1972-05-14",
        phone="+91 91234 56789",
        email="arun.kumar@careflow.ai",
        address="42 Anna Nagar, Chennai",
        emergency_contact="Sunita Kumar (+91 91234 56790)",
        blood_group="O+",
        allergies=["Penicillin"],
        medical_history=["Diabetes diagnosed 2023", "Hypertension 2024"],
        current_complaints="Difficulty breathing and fever for 3 days",
        assigned_doctor_id=doc1.id,
        assigned_assistant_id=asst1.id,
        hospital_id=hosp1.id,
        consent_status=True,
    )

    p2 = Patient(
        patient_id="CF-P1002",
        name="Meena S",
        age=42,
        gender="Female",
        dob="1984-11-20",
        phone="+91 98765 00001",
        email="meena.s@example.com",
        blood_group="A+",
        allergies=[],
        medical_history=["Asthma"],
        current_complaints="Dry cough and chest tightness",
        assigned_doctor_id=doc2.id,
        assigned_assistant_id=asst1.id,
        hospital_id=hosp2.id,
    )

    p3 = Patient(
        patient_id="CF-P1003",
        name="Ravi K",
        age=61,
        gender="Male",
        dob="1965-02-10",
        phone="+91 98765 00002",
        blood_group="B+",
        allergies=["Sulfa Drugs"],
        medical_history=["Coronary Artery Disease"],
        current_complaints="Severe stomach pain and dizziness",
        assigned_doctor_id=doc1.id,
        assigned_assistant_id=asst1.id,
        hospital_id=hosp1.id,
    )

    db.add_all([p1, p2, p3])
    db.flush()

    # ── 5. Create Queue Tokens (First-Come-First-Serve) ─────────────────
    q1 = Queue(
        token_number="#001",
        patient_id=p1.id,
        doctor_id=doc1.id,
        status="ready_for_doctor",
        position=1,
        est_wait_min=0,
        intake_progress=100,
    )
    q2 = Queue(
        token_number="#002",
        patient_id=p2.id,
        doctor_id=doc2.id,
        status="active",
        position=2,
        est_wait_min=8,
        intake_progress=72,
    )
    q3 = Queue(
        token_number="#003",
        patient_id=p3.id,
        doctor_id=doc1.id,
        status="waiting",
        position=3,
        est_wait_min=18,
        intake_progress=0,
    )
    db.add_all([q1, q2, q3])

    # ── 6. Create Appointments ─────────────────────────────────────────
    apt1 = Appointment(
        appointment_id="APT-101",
        patient_id=p1.id,
        doctor_id=doc1.id,
        hospital_id=hosp1.id,
        date=TODAY_STR,
        time="10:30 AM",
        status="Upcoming",
        reason="Follow-up consultation for breathlessness and fever",
    )
    apt2 = Appointment(
        appointment_id="APT-102",
        patient_id=p1.id,
        doctor_id=doc1.id,
        hospital_id=hosp1.id,
        date=(TODAY - timedelta(days=15)).isoformat(),
        time="02:00 PM",
        status="Completed",
        reason="Routine Diabetes & BP Checkup",
    )
    db.add_all([apt1, apt2])

    # ── 7. Create Reports ──────────────────────────────────────────────
    rep1 = Report(
        report_id="REP-101",
        patient_id=p1.id,
        report_type="Blood Test",
        title="Complete Blood Count (CBC) & HbA1c Panel",
        date=TODAY_STR,
        hospital_name="Apollo Hospitals Lab",
        file_name="cbc_report_arun.pdf",
        ocr_status="Completed",
        extracted_data={
            "summary": "Mild anemia detected. Hb level is 10.2 g/dL. Blood glucose elevated.",
            "abnormal_values": [
                {"parameter": "Hemoglobin (Hb)", "value": "10.2 g/dL", "reference": "13.0 - 17.0 g/dL", "flag": "LOW"},
                {"parameter": "Fasting Blood Glucose", "value": "148 mg/dL", "reference": "70 - 99 mg/dL", "flag": "HIGH"},
            ],
            "findings": ["Microcytic RBCs", "Elevated Fasting Glucose"],
        },
    )
    rep2 = Report(
        report_id="REP-102",
        patient_id=p1.id,
        report_type="Scan",
        title="Chest X-Ray PA View",
        date=(TODAY - timedelta(days=2)).isoformat(),
        hospital_name="Apollo Radiology",
        file_name="chest_xray_arun.png",
        ocr_status="Completed",
        extracted_data={
            "summary": "Subtle lower zone bronchial thickening observed. No gross consolidation.",
            "abnormal_values": [],
            "findings": ["Mild Bronchitis signs"],
        },
    )
    db.add_all([rep1, rep2])

    # ── 8. Create Prescriptions ────────────────────────────────────────
    rx1 = Prescription(
        prescription_id="RX-101",
        patient_id=p1.id,
        doctor_id=doc1.id,
        date=TODAY_STR,
        hospital_name="Apollo Hospitals",
        medicines=[
            {"name": "Paracetamol", "dosage": "500 mg", "frequency": "Twice daily", "duration": "3 days", "instructions": "After food"},
            {"name": "Metformin", "dosage": "500 mg", "frequency": "Twice daily", "duration": "30 days", "instructions": "With morning and night meals"},
            {"name": "Amlodipine", "dosage": "5 mg", "frequency": "Once daily", "duration": "30 days", "instructions": "Morning"},
        ],
        general_instructions="Drink plenty of water. Monitor blood sugar daily. Return if breathlessness increases.",
    )
    db.add(rx1)

    # ── 9. Create AI Case & Fact Extraction with Contradiction Alert ────
    case1 = Case(
        case_id="CASE-101",
        patient_id=p1.id,
        transcript=(
            "I have had difficulty breathing for 5 days. I also have fever since yesterday. "
            "I have no vomiting but I feel weak. I take metformin 500mg. "
            "I have no known allergies currently."
        ),
        status="in_review",
        progress_percent=92,
        red_flags=["Breathlessness reported for 5 days", "Elevated Fasting Glucose (148 mg/dL)"],
        missing_info=["Surgical History", "Family Allergy details"],
        contradictions=[
            {
                "id": "c1",
                "patient_statement": "No known allergies currently",
                "previous_record": "Penicillin allergy (Recorded 2023)",
                "detail": "Patient claims no allergies during voice intake, but hospital records document Penicillin allergy.",
                "status": "unresolved",
            }
        ],
        created_at=_days_ago(1),
    )
    db.add(case1)
    db.flush()

    facts = [
        Fact(case_id=case1.id, type="symptom", value="Breathlessness", evidence="difficulty breathing",
             span_start=11, span_end=31, negated=False, onset_date=TODAY - timedelta(days=5), confidence=0.91, status="pending"),
        Fact(case_id=case1.id, type="symptom", value="Fever", evidence="fever",
             span_start=55, span_end=60, negated=False, onset_date=TODAY - timedelta(days=1), confidence=0.87, status="approved"),
        Fact(case_id=case1.id, type="symptom", value="Fatigue", evidence="feel weak",
             span_start=101, span_end=110, negated=False, confidence=0.82, status="pending"),
        Fact(case_id=case1.id, type="history", value="Diabetes Mellitus", evidence="metformin",
             span_start=123, span_end=132, negated=False, confidence=0.85, status="approved"),
        Fact(case_id=case1.id, type="medication", value="Metformin", evidence="metformin",
             span_start=123, span_end=132, negated=False, dose="500mg", frequency="daily", confidence=0.95, status="approved"),
    ]
    for f in facts:
        db.add(f)

    # Notifications
    n1 = Notification(target_role="patient", target_id="CF-P1001", title="Upcoming Appointment", message="Appointment with Dr. Anitha Kumar today at 10:30 AM", type="appointment")
    n2 = Notification(target_role="patient", target_id="CF-P1001", title="New Prescription Available", message="Rx #RX-101 has been finalized and verified by Dr. Anitha Kumar", type="prescription")
    n3 = Notification(target_role="assistant", target_id="CF-A1001", title="Priority Alert", message="Patient Arun Kumar (CF-P1001) reported 5-day breathlessness", type="priority")
    n4 = Notification(target_role="doctor", target_id="CF-D1001", title="Case Ready for Triage", message="Case #CASE-101 for Arun Kumar is ready for clinical verification", type="info")
    db.add_all([n1, n2, n3, n4])

    db.commit()
    print("[SUCCESS] CareFlow AI multi-role datasets seeded successfully.")
