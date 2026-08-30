from datetime import date, datetime
from typing import Optional, List, Any, Dict
from pydantic import BaseModel, Field


# ─── Auth ──────────────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    user_code: str  # e.g. CF-P1001, CF-A1001, CF-D1001 or email
    password: str = "password123"


class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    role: str  # patient | assistant | doctor


class DemoLoginRequest(BaseModel):
    role: str  # patient | assistant | doctor


class UserOut(BaseModel):
    id: int
    user_code: str
    name: str
    email: str
    role: str

    model_config = {"from_attributes": True}


# ─── Patient ───────────────────────────────────────────────────────────────

class PatientCreate(BaseModel):
    name: str
    age: Optional[int] = None
    gender: Optional[str] = None
    dob: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    emergency_contact: Optional[str] = None
    blood_group: Optional[str] = "O+"
    allergies: List[str] = []
    medical_history: List[str] = []
    current_complaints: Optional[str] = None
    assigned_doctor_id: Optional[int] = None
    hospital_name: Optional[str] = "Apollo Hospitals"


class PatientOut(BaseModel):
    id: int
    patient_id: str
    name: str
    age: Optional[int]
    gender: Optional[str]
    dob: Optional[str]
    phone: Optional[str]
    email: Optional[str]
    address: Optional[str]
    emergency_contact: Optional[str]
    blood_group: Optional[str]
    allergies: List[str]
    medical_history: List[str]
    current_complaints: Optional[str]
    consent_status: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# ─── Prescription ──────────────────────────────────────────────────────────

class MedicineItem(BaseModel):
    name: str
    dosage: str
    frequency: str
    duration: str
    instructions: Optional[str] = ""


class PrescriptionCreate(BaseModel):
    patient_id: int
    medicines: List[MedicineItem]
    general_instructions: Optional[str] = ""


class PrescriptionOut(BaseModel):
    id: int
    prescription_id: str
    patient_id: int
    doctor_id: int
    date: str
    hospital_name: str
    medicines: List[Dict[str, Any]]
    general_instructions: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


# ─── Queue & Appointment ───────────────────────────────────────────────────

class QueueOut(BaseModel):
    id: int
    token_number: str
    patient_id: int
    patient_name: str
    doctor_name: Optional[str]
    status: str
    position: int
    est_wait_min: int
    intake_progress: int
    created_at: datetime


class AppointmentOut(BaseModel):
    id: int
    appointment_id: str
    patient_id: int
    doctor_name: str
    hospital_name: str
    date: str
    time: str
    status: str
    reason: Optional[str]

    model_config = {"from_attributes": True}


# ─── Report ────────────────────────────────────────────────────────────────

class ReportOut(BaseModel):
    id: int
    report_id: str
    patient_id: int
    report_type: str
    title: str
    date: str
    hospital_name: str
    file_name: Optional[str]
    ocr_status: str
    extracted_data: Dict[str, Any]

    model_config = {"from_attributes": True}


# ─── Fact & Case ───────────────────────────────────────────────────────────

class FactOut(BaseModel):
    id: int
    case_id: int
    type: str
    value: str
    evidence: str
    span_start: int
    span_end: int
    negated: bool
    onset_date: Optional[date]
    dose: Optional[str]
    frequency: Optional[str]
    confidence: float
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class FactUpdate(BaseModel):
    status: Optional[str] = None
    value: Optional[str] = None
    dose: Optional[str] = None
    frequency: Optional[str] = None
    onset_date: Optional[date] = None


class CaseOut(BaseModel):
    id: int
    case_id: str
    patient_id: int
    transcript: str
    status: str
    story: Optional[str]
    progress_percent: int
    red_flags: List[str]
    missing_info: List[str]
    contradictions: List[Dict[str, Any]]
    created_at: datetime
    updated_at: datetime
    patient: Optional[PatientOut] = None
    facts: List[FactOut] = []

    model_config = {"from_attributes": True}


# ─── Intake Q&A Chat ───────────────────────────────────────────────────────

class ChatMessageRequest(BaseModel):
    patient_id: int
    message: str
    language: str = "en-IN"


class ChatMessageResponse(BaseModel):
    reply: str
    suggested_options: List[str]
    extracted_facts: List[Dict[str, Any]]
    intake_progress: int


# ─── Audit & Dashboard ─────────────────────────────────────────────────────

class AuditEntryOut(BaseModel):
    id: int
    timestamp: datetime
    actor: str
    action: str
    details: Dict[str, Any]

    model_config = {"from_attributes": True}


class FinalizeResponse(BaseModel):
    case_id: int
    status: str
    story: str

    model_config = {"from_attributes": True}


class KPIStats(BaseModel):
    total_cases: int
    pending_review: int
    verified_stories: int
    low_confidence_flags: int


class ChartPoint(BaseModel):
    label: str
    count: int
    date: str


class CaseSummary(BaseModel):
    id: int
    patient_id: int
    patient_name: str
    status: str
    story: Optional[str]
    created_at: datetime
    fact_count: int
    pending_count: int


class DashboardResponse(BaseModel):
    kpi: KPIStats
    chart_data: List[ChartPoint]
    recent_cases: List[CaseSummary]
    recent_audit: List[AuditEntryOut]
    patients: List[PatientOut]


