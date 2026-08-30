from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, SessionLocal
from models import Base
from routers import auth, patients, intake, assistant, doctor, cases, audit, dashboard
from seed import seed

app = FastAPI(title="CareFlow AI Clinical Platform API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(patients.router)
app.include_router(intake.router)
app.include_router(assistant.router)
app.include_router(doctor.router)
app.include_router(cases.router)
app.include_router(audit.router)
app.include_router(dashboard.router)


@app.get("/health")
def health():
    return {"status": "ok", "service": "CareFlow AI Clinical Platform API v2.0"}


@app.on_event("startup")
def startup_event():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed(db)
    finally:
        db.close()
