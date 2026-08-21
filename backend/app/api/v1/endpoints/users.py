from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.rbac import get_current_user, require_roles, UserAuthPayload
from app.models.auth import User, Role
from app.schemas.auth import UserResponse

router = APIRouter()

@router.get("/", response_model=List[UserResponse])
async def list_users(
    current_user: UserAuthPayload = Depends(require_roles(["Admin", "Super Admin", "HOD", "Principal"])),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(User).order_by(User.created_at.desc())
    res = await db.execute(stmt)
    users = res.scalars().all()
    out = []
    for u in users:
        out.append(UserResponse(
            id=u.id,
            username=u.username,
            email=u.email,
            full_name=u.full_name,
            role=current_user.role,
            is_active=u.is_active
        ))
    return out
