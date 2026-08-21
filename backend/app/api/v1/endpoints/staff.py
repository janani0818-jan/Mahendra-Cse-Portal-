from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.rbac import get_current_user, require_roles, UserAuthPayload
from app.models.users import Staff

router = APIRouter()

@router.get("/")
async def get_staff_members(
    status: Optional[str] = None,
    current_user: UserAuthPayload = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    query = select(Staff)
    if status and current_user.role in ["Principal", "Dean", "HOD", "Admin"]:
        query = query.where(Staff.status == status)
    res = await db.execute(query)
    staff_list = res.scalars().all()
    return staff_list

@router.put("/{staff_id}/status")
async def update_staff_status(
    staff_id: str,
    status_val: str,
    current_user: UserAuthPayload = Depends(require_roles(["Principal", "Dean", "HOD", "Admin"])),
    db: AsyncSession = Depends(get_db)
):
    if status_val not in ["Active", "Away", "Inactive", "Busy"]:
        raise HTTPException(status_code=400, detail="Invalid staff status value")
        
    stmt = select(Staff).where(Staff.id == staff_id)
    res = await db.execute(stmt)
    staff = res.scalars().first()
    if not staff:
        raise HTTPException(status_code=404, detail="Staff member not found")
        
    staff.status = status_val
    await db.commit()
    return {"message": f"Staff status updated to {status_val}"}
