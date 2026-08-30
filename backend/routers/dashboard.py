from datetime import datetime, timedelta
from collections import defaultdict
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import Case, Fact, Patient, AuditEntry
from schemas import DashboardResponse, KPIStats, ChartPoint, CaseSummary, AuditEntryOut, PatientOut

router = APIRouter(prefix="/api", tags=["dashboard"])
DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

@router.get("/dashboard", response_model=DashboardResponse)
def get_dashboard(db: Session = Depends(get_db)):
    total_cases = db.query(Case).count()
    pending_review = db.query(Case).filter(Case.status == "in_review").count()
    verified_stories = db.query(Case).filter(Case.status == "verified").count()
    low_confidence_flags = db.query(Fact).filter(Fact.confidence < 0.50, Fact.status == "pending").count()

    kpi = KPIStats(total_cases=total_cases, pending_review=pending_review,
                   verified_stories=verified_stories, low_confidence_flags=low_confidence_flags)

    today = datetime.utcnow().date()
    counts_by_date = defaultdict(int)
    seven_days_ago = datetime.utcnow() - timedelta(days=6)
    for case in db.query(Case).filter(Case.created_at >= seven_days_ago).all():
        counts_by_date[case.created_at.date()] += 1

    chart_data = [
        ChartPoint(label=DAY_LABELS[(today - timedelta(days=6 - i)).weekday()],
                   count=counts_by_date.get(today - timedelta(days=6 - i), 0),
                   date=(today - timedelta(days=6 - i)).isoformat())
        for i in range(7)
    ]

    raw_cases = db.query(Case).order_by(Case.created_at.desc()).limit(10).all()
    recent = [CaseSummary(
        id=c.id, patient_id=c.patient_id,
        patient_name=c.patient.name if c.patient else "Unknown",
        status=c.status, story=c.story, created_at=c.created_at,
        fact_count=len(c.facts), pending_count=sum(1 for f in c.facts if f.status == "pending"),
    ) for c in raw_cases]

    audit_entries = db.query(AuditEntry).order_by(AuditEntry.timestamp.desc()).limit(15).all()
    patients = db.query(Patient).order_by(Patient.created_at.desc()).limit(20).all()

    return DashboardResponse(
        kpi=kpi, chart_data=chart_data, recent_cases=recent,
        recent_audit=[AuditEntryOut.model_validate(e) for e in audit_entries],
        patients=[PatientOut.model_validate(p) for p in patients],
    )
