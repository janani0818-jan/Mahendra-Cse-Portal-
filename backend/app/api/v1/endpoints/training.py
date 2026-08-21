from typing import List
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel

from app.core.database import get_db
from app.core.rbac import get_current_user, require_roles, UserAuthPayload
from app.models.placement import TrainingProgram

router = APIRouter()

class TrainingCreate(BaseModel):
    title: str
    trainer_name: str
    start_date: datetime
    duration_days: int
    target_year: int

@router.get("/")
async def get_training_programs(
    current_user: UserAuthPayload = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(TrainingProgram).order_by(TrainingProgram.start_date.desc())
    res = await db.execute(stmt)
    trainings = res.scalars().all()
    if not trainings:
        return [
            {
                "id": "tr-1",
                "title": "Full Stack Web Development & FastAPI Masterclass",
                "trainer_name": "Senior Industry Experts",
                "start_date": datetime.now(timezone.utc).isoformat(),
                "duration_days": 14,
                "target_year": 4,
                "status": "Active"
            },
            {
                "id": "tr-2",
                "title": "Data Structures & Algorithms Bootcamp",
                "trainer_name": "Dr. Suresh Iyer & Team",
                "start_date": datetime.now(timezone.utc).isoformat(),
                "duration_days": 30,
                "target_year": 3,
                "status": "Active"
            }
        ]
    return trainings

@router.post("/")
async def create_training_program(
    req: TrainingCreate,
    current_user: UserAuthPayload = Depends(require_roles(["HOD", "Trainer", "Placement Officer", "Admin"])),
    db: AsyncSession = Depends(get_db)
):
    prog = TrainingProgram(
        title=req.title,
        trainer_name=req.trainer_name,
        start_date=req.start_date,
        duration_days=req.duration_days,
        target_year=req.target_year,
        created_by=current_user.username
    )
    db.add(prog)
    await db.commit()
    await db.refresh(prog)
    return prog
