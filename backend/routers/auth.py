from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import User, Patient, Doctor, MedicalAssistant
from schemas import LoginRequest, RegisterRequest, DemoLoginRequest, UserOut

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    code = payload.user_code.strip()
    
    # Query user by user_code or email
    user = (
        db.query(User)
        .filter((User.user_code == code) | (User.email == code))
        .first()
    )

    if not user:
        raise HTTPException(status_code=401, detail="Invalid User ID / Email or Password")

    # Resolve linked entity ID
    linked_entity_id = None
    if user.role == "patient":
        p = db.query(Patient).filter(Patient.patient_id == user.user_code).first()
        if p: linked_entity_id = p.id
    elif user.role == "doctor":
        d = db.query(Doctor).filter(Doctor.doctor_id == user.user_code).first()
        if d: linked_entity_id = d.id
    elif user.role == "assistant":
        a = db.query(MedicalAssistant).filter(MedicalAssistant.assistant_id == user.user_code).first()
        if a: linked_entity_id = a.id

    return {
        "user_id": user.id,
        "user_code": user.user_code,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "linked_entity_id": linked_entity_id,
        "is_demo": False,
        "token": f"token-{user.user_code}-2026",
    }


@router.post("/register")
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email.strip()).first()
    if existing:
        raise HTTPException(status_code=400, detail="Account with this email already exists.")

    role = payload.role.strip().lower()
    if role not in ["patient", "assistant", "doctor"]:
        role = "patient"

    count = db.query(User).count() + 101
    prefix = "CF-P" if role == "patient" else "CF-A" if role == "assistant" else "CF-D"
    user_code = f"{prefix}{count}"

    new_user = User(
        user_code=user_code,
        name=payload.name.strip(),
        email=payload.email.strip(),
        role=role,
        password_hash=payload.password,
    )
    db.add(new_user)
    db.flush()

    linked_id = None
    if role == "patient":
        doc = db.query(Doctor).first()
        asst = db.query(MedicalAssistant).first()
        pat = Patient(
            patient_id=user_code,
            name=payload.name.strip(),
            email=payload.email.strip(),
            assigned_doctor_id=doc.id if doc else 1,
            assigned_assistant_id=asst.id if asst else 1,
            consent_status=True,
        )
        db.add(pat)
        db.flush()
        linked_id = pat.id
    elif role == "assistant":
        asst = MedicalAssistant(
            assistant_id=user_code,
            name=payload.name.strip(),
            department="OPD Triage & Patient Flow",
            hospital_name="Apollo Hospitals",
            user_id=new_user.id,
        )
        db.add(asst)
        db.flush()
        linked_id = asst.id
    elif role == "doctor":
        doc = Doctor(
            doctor_id=user_code,
            name=payload.name.strip(),
            specialization="General Medicine & Internal Care",
            department="General Medicine",
            hospital_name="Apollo Hospitals",
            user_id=new_user.id,
        )
        db.add(doc)
        db.flush()
        linked_id = doc.id

    db.commit()

    return {
        "user_id": new_user.id,
        "user_code": new_user.user_code,
        "name": new_user.name,
        "email": new_user.email,
        "role": new_user.role,
        "linked_entity_id": linked_id,
        "is_demo": False,
        "token": f"token-{new_user.user_code}-2026",
    }


@router.post("/demo-login")
def demo_login(payload: DemoLoginRequest, db: Session = Depends(get_db)):
    role = payload.role.strip().lower()
    if role == "patient":
        user_code = "CF-P1001"
    elif role == "assistant":
        user_code = "CF-A1001"
    else:
        user_code = "CF-D1001"

    user = db.query(User).filter(User.user_code == user_code).first()
    if not user:
        # Fallback to first user of matching role
        user = db.query(User).filter(User.role == role).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="Demo account not found")

    linked_entity_id = None
    if user.role == "patient":
        p = db.query(Patient).filter(Patient.patient_id == user.user_code).first()
        if p: linked_entity_id = p.id
    elif user.role == "doctor":
        d = db.query(Doctor).filter(Doctor.doctor_id == user.user_code).first()
        if d: linked_entity_id = d.id
    elif user.role == "assistant":
        a = db.query(MedicalAssistant).filter(MedicalAssistant.assistant_id == user.user_code).first()
        if a: linked_entity_id = a.id

    return {
        "user_id": user.id,
        "user_code": user.user_code,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "linked_entity_id": linked_entity_id,
        "is_demo": True,
        "token": f"demo-token-{user.user_code}-2026",
    }


@router.get("/me")
def get_current_user(user_code: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.user_code == user_code).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserOut.model_validate(user)

