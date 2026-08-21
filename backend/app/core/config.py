import os
from typing import List
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseSettings):
    PROJECT_NAME: str = "Mahendra CSE Portal Enterprise ERP"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "mahendra_cse_erp_super_secret_jwt_key_2026_change_in_prod")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # Database Configuration - defaults to SQLite for local standalone robustness
    DATABASE_URL_STR: str = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./mahendra_erp.db")
    
    @property
    def DATABASE_URL(self) -> str:
        return os.getenv("DATABASE_URL", self.DATABASE_URL_STR)
        
    @property
    def SYNC_DATABASE_URL(self) -> str:
        return os.getenv("SYNC_DATABASE_URL", "sqlite:///./mahendra_erp.db")

    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
        "*"
    ]

    class Config:
        case_sensitive = True

settings = Settings()
