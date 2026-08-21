from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import engine, Base
from app.api.v1.router import api_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Auto create all database tables if they do not exist
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
            def migrate(sync_conn):
                from sqlalchemy import inspect, text
                inspector = inspect(sync_conn)
                columns = {c["name"] for c in inspector.get_columns("tasks")} if "tasks" in inspector.get_table_names() else set()
                if "work_done_so_far" not in columns:
                    sync_conn.execute(text("ALTER TABLE tasks ADD COLUMN work_done_so_far TEXT"))
            await conn.run_sync(migrate)
    except Exception as e:
        print(f"[Warning] PostgreSQL connection refused: {e}")
        print("[Info] Dynamically switching to local SQLite database: ./mahendra_erp.db")
        from sqlalchemy.ext.asyncio import create_async_engine
        from app.core.database import AsyncSessionLocal
        sqlite_engine = create_async_engine("sqlite+aiosqlite:///./mahendra_erp.db", connect_args={"check_same_thread": False})
        AsyncSessionLocal.configure(bind=sqlite_engine)
        async with sqlite_engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
            def migrate_sqlite(sync_conn):
                from sqlalchemy import inspect, text
                inspector = inspect(sync_conn)
                columns = {c["name"] for c in inspector.get_columns("tasks")} if "tasks" in inspector.get_table_names() else set()
                if "work_done_so_far" not in columns:
                    sync_conn.execute(text("ALTER TABLE tasks ADD COLUMN work_done_so_far TEXT"))
            await conn.run_sync(migrate_sqlite)
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url=f"{settings.API_V1_STR}/docs",
    redoc_url=f"{settings.API_V1_STR}/redoc",
    lifespan=lifespan
)

# CORS Security Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/")
async def root():
    return {
        "status": "healthy",
        "app": settings.PROJECT_NAME,
        "version": "1.0.0",
        "docs": f"{settings.API_V1_STR}/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
