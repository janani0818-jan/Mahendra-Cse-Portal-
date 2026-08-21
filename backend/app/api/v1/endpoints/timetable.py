from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from pydantic import BaseModel

from app.core.database import get_db
from app.models.academic import TimetableEntry

router = APIRouter()

class TimetableItemSchema(BaseModel):
    id: Optional[str] = None
    year_num: int
    section_code: str
    day_of_week: str
    period_number: int
    period_time: Optional[str] = None
    subject_code: Optional[str] = None
    subject_name: str
    faculty_name: str
    room_number: Optional[str] = "CSE Block, Room 302"

    class Config:
        from_attributes = True

class BulkSeedTimetableSchema(BaseModel):
    entries: List[TimetableItemSchema]

@router.get("/{year}/{section}", response_model=List[TimetableItemSchema])
async def get_class_timetable(
    year: int,
    section: str,
    day: Optional[str] = Query(None, description="Optional filter by day of week"),
    db: AsyncSession = Depends(get_db)
):
    """
    Get period timetable for a specific year and section (e.g. Year 2, Section B).
    """
    section_clean = section.upper().strip()
    stmt = select(TimetableEntry).where(
        TimetableEntry.year_num == year,
        TimetableEntry.section_code == section_clean
    )
    
    if day:
        stmt = stmt.where(TimetableEntry.day_of_week.ilike(day))
        
    stmt = stmt.order_by(TimetableEntry.period_number.asc())
    result = await db.execute(stmt)
    entries = result.scalars().all()
    return entries

@router.post("/update-slot")
async def update_single_slot(
    item: TimetableItemSchema,
    db: AsyncSession = Depends(get_db)
):
    """
    Update a single period slot in the database for admin, HOD, and faculty edits.
    """
    section_clean = item.section_code.upper().strip()
    stmt = select(TimetableEntry).where(
        TimetableEntry.year_num == item.year_num,
        TimetableEntry.section_code == section_clean,
        TimetableEntry.day_of_week == item.day_of_week,
        TimetableEntry.period_number == item.period_number
    )
    res = await db.execute(stmt)
    existing = res.scalars().first()

    if existing:
        existing.period_time = item.period_time
        existing.subject_code = item.subject_code
        existing.subject_name = item.subject_name
        existing.faculty_name = item.faculty_name
        existing.room_number = item.room_number
    else:
        new_entry = TimetableEntry(
            id=f"tt_{item.year_num}{section_clean}_{item.day_of_week[:3].lower()}_p{item.period_number}",
            year_num=item.year_num,
            section_code=section_clean,
            day_of_week=item.day_of_week,
            period_number=item.period_number,
            period_time=item.period_time,
            subject_code=item.subject_code,
            subject_name=item.subject_name,
            faculty_name=item.faculty_name,
            room_number=item.room_number
        )
        db.add(new_entry)

    await db.commit()
    return {"status": "success", "message": f"Updated period {item.period_number} on {item.day_of_week}"}

@router.post("/seed", status_code=201)
async def seed_timetables(
    payload: BulkSeedTimetableSchema,
    db: AsyncSession = Depends(get_db)
):
    """
    Bulk seed or update timetable entries for all classes directly in database.
    """
    count = 0
    for item in payload.entries:
        section_clean = item.section_code.upper().strip()
        stmt = select(TimetableEntry).where(
            TimetableEntry.year_num == item.year_num,
            TimetableEntry.section_code == section_clean,
            TimetableEntry.day_of_week == item.day_of_week,
            TimetableEntry.period_number == item.period_number
        )
        res = await db.execute(stmt)
        existing = res.scalars().first()

        if existing:
            existing.period_time = item.period_time
            existing.subject_code = item.subject_code
            existing.subject_name = item.subject_name
            existing.faculty_name = item.faculty_name
            existing.room_number = item.room_number
        else:
            new_entry = TimetableEntry(
                id=f"tt_{item.year_num}{section_clean}_{item.day_of_week[:3].lower()}_p{item.period_number}",
                year_num=item.year_num,
                section_code=section_clean,
                day_of_week=item.day_of_week,
                period_number=item.period_number,
                period_time=item.period_time,
                subject_code=item.subject_code,
                subject_name=item.subject_name,
                faculty_name=item.faculty_name,
                room_number=item.room_number
            )
            db.add(new_entry)
        count += 1

    await db.commit()
    return {"message": f"Successfully updated/seeded {count} timetable entries in database."}

@router.get("/staff/{faculty_name}", response_model=List[TimetableItemSchema])
async def get_staff_timetable(
    faculty_name: str,
    day: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db)
):
    """Return timetable entries assigned to a faculty member across all years/sections."""
    stmt = select(TimetableEntry).where(TimetableEntry.faculty_name.ilike(f"%{faculty_name.strip()}%"))
    if day:
        stmt = stmt.where(TimetableEntry.day_of_week.ilike(day))
    stmt = stmt.order_by(TimetableEntry.year_num, TimetableEntry.section_code, TimetableEntry.period_number)
    result = await db.execute(stmt)
    return result.scalars().all()
