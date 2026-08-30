from pydantic_settings import BaseSettings, SettingsConfigDict
from datetime import date


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./careflow.db"
    SECRET_KEY: str = "dev-secret-key"
    ACTOR_NAME: str = "Dr. Priya Sharma"
    ACTOR_ROLE: str = "Doctor"
    REFERENCE_DATE: str = ""  # Empty = today

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    def get_reference_date(self) -> date:
        if self.REFERENCE_DATE:
            return date.fromisoformat(self.REFERENCE_DATE)
        return date.today()


settings = Settings()
