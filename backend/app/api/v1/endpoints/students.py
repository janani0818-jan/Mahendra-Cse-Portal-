from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.rbac import get_current_user, UserAuthPayload
from app.models.users import Student

router = APIRouter()

@router.get("/")
async def get_students(
    year: Optional[int] = None,
    section: Optional[str] = None,
    current_user: UserAuthPayload = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    query = select(Student)
    if year:
        query = query.where(Student.year == year)
    res = await db.execute(query)
    students = res.scalars().all()
    
    # Return mock/seeded student directory list if empty for UI display
    if not students:
        return [
            {
                "id": "std-1",
                "roll_number": "22CSE01",
                "register_number": "611322104001",
                "name": "Aravind Kumar",
                "year": 3,
                "section": "A",
                "department": "CSE",
                "email": "aravind@student.mahendra.tech",
                "placement_status": "Eligible",
                "training_status": "Completed"
            },
            {
                "id": "std-2",
                "roll_number": "21CSE45",
                "register_number": "611321104045",
                "name": "Priya Dharshini",
                "year": 4,
                "section": "B",
                "department": "CSE",
                "email": "priya@student.mahendra.tech",
                "placement_status": "Placed (TCS 7.5 LPA)",
                "training_status": "Completed"
            }
        ]
    return students

@router.get("/class-roster")
async def get_class_roster(
    year: int,
    section: str,
    current_user: UserAuthPayload = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Return the student roster for marks entry. Uses database students when available."""
    from app.models.academic import Section
    from app.models.auth import User
    section_clean = section.upper().strip()
    stmt = select(Student, User).join(User, User.id == Student.user_id).join(Section, Section.id == Student.section_id).where(
        Student.year == year,
        Section.name == section_clean
    ).order_by(Student.roll_number)
    res = await db.execute(stmt)
    rows = res.all()
    if rows:
        return [{
            "id": student.id,
            "roll_number": student.roll_number,
            "register_number": student.register_number,
            "student_name": user.full_name or user.username,
            "year": year,
            "section": section_clean
        } for student, user in rows]

    # Development/demo roster so the marks screen is usable before student master data is seeded.
    return [
        {"id": f"demo-{year}{section_clean}-{i:02d}", "roll_number": f"{year}CSE{section_clean}{i:02d}",
         "register_number": f"6113{year}2410{i:02d}", "student_name": f"Student {i:02d}",
         "year": year, "section": section_clean}
        for i in range(1, 61)
    ]
