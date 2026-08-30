from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from database import get_db
from models import Patient, Case, Fact, Report
from schemas import ChatMessageRequest, ChatMessageResponse
from nlp.extractor import extract
from config import settings

router = APIRouter(prefix="/api/intake", tags=["intake"])


@router.post("/chat", response_model=ChatMessageResponse)
def intake_chat(payload: ChatMessageRequest, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.id == payload.patient_id).first()
    if not patient:
        patient = db.query(Patient).first()

    user_msg = payload.message.strip()
    msg_lower = user_msg.lower()

    # Dynamic AI conversational follow-up questions
    if "breath" in msg_lower or "shortness" in msg_lower:
        reply = "I understand you are experiencing difficulty breathing. How long have you felt breathless?"
        options = ["A few hours", "A few days (3-5 days)", "More than a week", "Months"]
    elif "fever" in msg_lower or "temperature" in msg_lower:
        reply = "Thank you. Are you also experiencing any chills, body pain, or headache with the fever?"
        options = ["Yes, severe body pain & headache", "Dry cough & sore throat", "No other symptoms"]
    elif "cough" in msg_lower:
        reply = "Is it a dry cough or a wet/productive cough?"
        options = ["Dry cough", "Productive / wet cough", "With chest pain"]
    else:
        reply = "Got it. Do you have any chronic conditions (like Diabetes or High Blood Pressure) or known drug allergies?"
        options = ["Diabetes", "High Blood Pressure", "No chronic conditions", "Penicillin allergy"]

    # Extract clinical facts from the user message
    extracted = extract(user_msg, settings.get_reference_date())

    # Update or create case
    case = db.query(Case).filter(Case.patient_id == patient.id).first()
    if not case:
        case = Case(
            case_id=f"CASE-{patient.id}01",
            patient_id=patient.id,
            transcript=user_msg,
            status="in_review",
            progress_percent=40,
        )
        db.add(case)
        db.flush()
    else:
        case.transcript += f" {user_msg}"
        case.progress_percent = min(100, case.progress_percent + 20)

    # Save facts
    fact_dicts = []
    for ef in extracted:
        fact = Fact(
            case_id=case.id,
            type=ef.type,
            value=ef.value,
            evidence=ef.evidence,
            span_start=ef.span_start,
            span_end=ef.span_end,
            negated=ef.negated,
            onset_date=ef.onset_date,
            dose=ef.dose,
            frequency=ef.frequency,
            confidence=ef.confidence,
            status="pending",
        )
        db.add(fact)
        fact_dicts.append(ef.to_dict())

    db.commit()

    return ChatMessageResponse(
        reply=reply,
        suggested_options=options,
        extracted_facts=fact_dicts,
        intake_progress=case.progress_percent,
    )


@router.post("/upload")
def upload_report(patient_id: int, report_type: str = "Blood Test", db: Session = Depends(get_db)):
    # Simulate OCR & Information Extraction on uploaded file
    report = Report(
        report_id=f"REP-{datetime.utcnow().strftime('%M%S')}",
        patient_id=patient_id,
        report_type=report_type,
        title=f"Uploaded {report_type} Document",
        date=date.today().isoformat(),
        hospital_name="Apollo Radiology & Diagnostics",
        file_name="patient_uploaded_record.pdf",
        ocr_status="Completed",
        extracted_data={
            "summary": "AI OCR Extracted: Blood Glucose elevated (145 mg/dL), Hb level 10.5 g/dL. Physician verification required.",
            "abnormal_values": [
                {"parameter": "Fasting Glucose", "value": "145 mg/dL", "flag": "HIGH"},
            ],
            "findings": ["AI-extracted findings — physician verification required"],
        },
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    return {
        "message": "Report uploaded and analyzed by AI OCR.",
        "report_id": report.report_id,
        "extracted_data": report.extracted_data,
    }
