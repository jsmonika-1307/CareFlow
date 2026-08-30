import json
from datetime import date, datetime
from sqlalchemy import (
    Column, Integer, String, Text, Boolean, Float,
    DateTime, Date, ForeignKey, JSON
)
from sqlalchemy.orm import relationship
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(50), unique=True, index=True, nullable=False) # e.g. CF-P1001, CF-A1001, CF-D1001
    name = Column(String(200), nullable=False)
    email = Column(String(200), unique=True, nullable=False)
    role = Column(String(50), nullable=False) # patient | assistant | doctor
    password_hash = Column(String(200), nullable=False, default="password123")
    created_at = Column(DateTime, default=datetime.utcnow)


class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(String(50), unique=True, index=True, nullable=False) # e.g. CF-P1001
    name = Column(String(200), nullable=False)
    age = Column(Integer, nullable=True)
    gender = Column(String(20), nullable=True)
    dob = Column(String(50), nullable=True)
    phone = Column(String(50), nullable=True)
    email = Column(String(200), nullable=True)
    address = Column(String(300), nullable=True)
    emergency_contact = Column(String(100), nullable=True)
    blood_group = Column(String(20), nullable=True)
    allergies = Column(JSON, default=list) # e.g. ["Penicillin", "Dust"]
    medical_history = Column(JSON, default=list) # e.g. ["Diabetes diagnosed 2023"]
    current_complaints = Column(Text, nullable=True)
    assigned_doctor_id = Column(Integer, ForeignKey("doctors.id"), nullable=True)
    assigned_assistant_id = Column(Integer, ForeignKey("assistants.id"), nullable=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"), nullable=True)
    consent_status = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    cases = relationship("Case", back_populates="patient", cascade="all, delete-orphan")
    appointments = relationship("Appointment", back_populates="patient")
    reports = relationship("Report", back_populates="patient")
    prescriptions = relationship("Prescription", back_populates="patient")
    queue_entries = relationship("Queue", back_populates="patient")


class Doctor(Base):
    __tablename__ = "doctors"

    id = Column(Integer, primary_key=True, index=True)
    doctor_id = Column(String(50), unique=True, index=True, nullable=False) # e.g. CF-D1001
    name = Column(String(200), nullable=False)
    specialization = Column(String(150), nullable=False)
    department = Column(String(150), nullable=False)
    hospital_name = Column(String(200), nullable=False)
    contact = Column(String(50), nullable=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    appointments = relationship("Appointment", back_populates="doctor")
    prescriptions = relationship("Prescription", back_populates="doctor")


class MedicalAssistant(Base):
    __tablename__ = "assistants"

    id = Column(Integer, primary_key=True, index=True)
    assistant_id = Column(String(50), unique=True, index=True, nullable=False) # e.g. CF-A1001
    name = Column(String(200), nullable=False)
    department = Column(String(150), nullable=False)
    hospital_name = Column(String(200), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)


class Hospital(Base):
    __tablename__ = "hospitals"

    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(String(50), unique=True, index=True, nullable=False)
    hospital_name = Column(String(200), nullable=False)
    location = Column(String(200), nullable=False)
    department = Column(String(100), nullable=False)


class Queue(Base):
    __tablename__ = "queue"

    id = Column(Integer, primary_key=True, index=True)
    token_number = Column(String(20), nullable=False) # e.g. #001
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("doctors.id"), nullable=True)
    status = Column(String(30), default="waiting") # waiting | active | assisted | ready_for_doctor | completed
    position = Column(Integer, default=1)
    est_wait_min = Column(Integer, default=10)
    intake_progress = Column(Integer, default=0) # 0 to 100%
    created_at = Column(DateTime, default=datetime.utcnow)

    patient = relationship("Patient", back_populates="queue_entries")


class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)
    appointment_id = Column(String(50), unique=True, nullable=False)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("doctors.id"), nullable=False)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"), nullable=True)
    date = Column(String(50), nullable=False)
    time = Column(String(50), nullable=False)
    status = Column(String(30), default="Upcoming") # Upcoming | Completed | Cancelled
    reason = Column(String(300), nullable=True)

    patient = relationship("Patient", back_populates="appointments")
    doctor = relationship("Doctor", back_populates="appointments")


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(String(50), unique=True, nullable=False)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    report_type = Column(String(50), nullable=False) # Blood Test | Scan | X-Ray | MRI | Other
    title = Column(String(200), nullable=False)
    date = Column(String(50), nullable=False)
    hospital_name = Column(String(200), nullable=False)
    file_name = Column(String(200), nullable=True)
    ocr_status = Column(String(50), default="Completed")
    extracted_data = Column(JSON, default=dict) # { abnormal_values: [], findings: [], summary: "" }

    patient = relationship("Patient", back_populates="reports")


class Prescription(Base):
    __tablename__ = "prescriptions"

    id = Column(Integer, primary_key=True, index=True)
    prescription_id = Column(String(50), unique=True, nullable=False) # e.g. RX-101
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("doctors.id"), nullable=False)
    date = Column(String(50), nullable=False)
    hospital_name = Column(String(200), nullable=False)
    medicines = Column(JSON, default=list) # [{ name, dosage, frequency, duration, instructions }]
    general_instructions = Column(Text, nullable=True)
    status = Column(String(30), default="FINALIZED") # DRAFT | FINALIZED | AVAILABLE
    created_at = Column(DateTime, default=datetime.utcnow)

    patient = relationship("Patient", back_populates="prescriptions")
    doctor = relationship("Doctor", back_populates="prescriptions")


class Case(Base):
    __tablename__ = "cases"

    id = Column(Integer, primary_key=True, index=True)
    case_id = Column(String(50), unique=True, nullable=False)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    transcript = Column(Text, nullable=False, default="")
    status = Column(String(30), nullable=False, default="draft") # draft | in_review | verified
    story = Column(Text, nullable=True)
    progress_percent = Column(Integer, default=0)
    red_flags = Column(JSON, default=list)
    missing_info = Column(JSON, default=list)
    contradictions = Column(JSON, default=list) # [{ statement, record, detail, status }]
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    patient = relationship("Patient", back_populates="cases")
    facts = relationship("Fact", back_populates="case", cascade="all, delete-orphan")


class Fact(Base):
    __tablename__ = "facts"

    id = Column(Integer, primary_key=True, index=True)
    case_id = Column(Integer, ForeignKey("cases.id"), nullable=False)
    type = Column(String(30), nullable=False) # symptom | medication | history
    value = Column(String(300), nullable=False)
    evidence = Column(String(500), nullable=False)
    span_start = Column(Integer, nullable=False)
    span_end = Column(Integer, nullable=False)
    negated = Column(Boolean, default=False)
    onset_date = Column(Date, nullable=True)
    dose = Column(String(100), nullable=True)
    frequency = Column(String(100), nullable=True)
    confidence = Column(Float, nullable=False, default=0.7)
    status = Column(String(30), nullable=False, default="pending") # pending | approved | rejected
    created_at = Column(DateTime, default=datetime.utcnow)

    case = relationship("Case", back_populates="facts")


class AuditEntry(Base):
    __tablename__ = "audit_entries"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    actor = Column(String(200), nullable=False)
    action = Column(String(100), nullable=False)
    details = Column(JSON, default=dict)


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    target_role = Column(String(50), nullable=False) # patient | assistant | doctor | all
    target_id = Column(String(50), nullable=True) # e.g. CF-P1001
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), default="info") # info | priority | appointment | prescription
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

