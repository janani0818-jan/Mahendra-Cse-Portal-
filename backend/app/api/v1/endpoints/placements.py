from typing import List
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel

from app.core.database import get_db
from app.core.rbac import get_current_user, require_roles, UserAuthPayload
from app.models.placement import PlacementDrive, DriveRound, Placement

router = APIRouter()

class DriveCreate(BaseModel):
    company_name: str
    role_title: str
    package_details: str
    drive_date: datetime
    eligibility_criteria: str

@router.get("/drives")
async def get_placement_drives(
    current_user: UserAuthPayload = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(PlacementDrive).order_by(PlacementDrive.drive_date.asc())
    res = await db.execute(stmt)
    drives = res.scalars().all()
    if not drives:
        return [
            {
                "id": "drv-1",
                "company_name": "TCS (Digital & Ninja)",
                "role_title": "Software Engineer",
                "package_details": "7.5 LPA",
                "drive_date": datetime.now(timezone.utc).isoformat(),
                "eligibility_criteria": "CGPA 7.0+, No active backlogs",
                "status": "Upcoming"
            },
            {
                "id": "drv-2",
                "company_name": "Zoho Corporation",
                "role_title": "Product Developer",
                "package_details": "8.4 LPA",
                "drive_date": datetime.now(timezone.utc).isoformat(),
                "eligibility_criteria": "Open to all CSE Final Year students",
                "status": "Ongoing"
            }
        ]
    return drives

@router.post("/drives")
async def create_placement_drive(
    req: DriveCreate,
    current_user: UserAuthPayload = Depends(require_roles(["Placement Officer", "HOD", "Admin"])),
    db: AsyncSession = Depends(get_db)
):
    drive = PlacementDrive(
        company_name=req.company_name,
        role_title=req.role_title,
        package_details=req.package_details,
        drive_date=req.drive_date,
        eligibility_criteria=req.eligibility_criteria,
        status="Upcoming",
        created_by=current_user.username
    )
    db.add(drive)
    await db.commit()
    await db.refresh(drive)
    return drive
