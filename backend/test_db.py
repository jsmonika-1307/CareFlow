from database import engine
try:
    with engine.connect() as conn:
        print("SUCCESS")
except Exception as e:
    print(f"FAILED: {e}")
