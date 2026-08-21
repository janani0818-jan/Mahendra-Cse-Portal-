import os
from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from app.core.config import settings

database_url = settings.DATABASE_URL
# Fallback to SQLite async engine if asyncpg driver isn't installed or local test environment
if "sqlite" in database_url:
    engine = create_async_engine(database_url, connect_args={"check_same_thread": False})
else:
    try:
        engine = create_async_engine(database_url, echo=False, pool_pre_ping=True)
    except Exception:
        # Fallback to local SQLite DB file for dev robustness
        sqlite_url = "sqlite+aiosqlite:///./mahendra_erp.db"
        engine = create_async_engine(sqlite_url, connect_args={"check_same_thread": False})

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False
)

Base = declarative_base()

async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
