from typing import List
from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from database import get_db
from models import AuditEntry
from schemas import AuditEntryOut

router = APIRouter(prefix="/api/audit", tags=["audit"])

@router.get("", response_model=List[AuditEntryOut])
def get_audit_log(limit: int = 100, db: Session = Depends(get_db)):
    return db.query(AuditEntry).order_by(AuditEntry.timestamp.desc()).limit(limit).all()

@router.get("/export")
def export_audit_log(db: Session = Depends(get_db)):
    entries = db.query(AuditEntry).order_by(AuditEntry.timestamp.asc()).all()
    data = [{"id": e.id, "timestamp": e.timestamp.isoformat(), "actor": e.actor,
              "action": e.action, "details": e.details} for e in entries]
    return JSONResponse(
        content={"audit_log": data, "total": len(data)},
        headers={"Content-Disposition": 'attachment; filename="careflow_audit_log.json"'},
    )
