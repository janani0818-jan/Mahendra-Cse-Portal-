from typing import List
from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.rbac import get_current_user, UserAuthPayload
from app.models.system import Notification, Announcement

router = APIRouter()

@router.get("/")
async def get_notifications(
    current_user: UserAuthPayload = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    is_faculty = current_user.role in ["Faculty", "Staff", "HOD", "Admin"]
    stmt = select(Notification).where(
        (Notification.recipient_user_id == current_user.user_id) |
        (Notification.recipient_role == current_user.role) |
        (Notification.recipient_role == "ALL") |
        ((Notification.recipient_role == "Faculty") if is_faculty else False)
    ).order_by(Notification.created_at.desc())
    res = await db.execute(stmt)
    notifications = res.scalars().all()
    if not notifications:
        return [
            {
                "id": "notif-1",
                "title": "📌 Task Assigned by HOD",
                "message": "HOD has assigned a task to you. Please complete it on time.",
                "type": "Task Assigned",
                "is_read": False,
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": "notif-2",
                "title": "Placement Drive Alert",
                "message": "Zoho Corporation drive scheduled for 4th Year CSE Students.",
                "type": "Placement Added",
                "is_read": False,
                "created_at": datetime.now(timezone.utc).isoformat()
            }
        ]
    return notifications

@router.get("/announcements")
async def get_announcements(
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Announcement).order_by(Announcement.created_at.desc())
    res = await db.execute(stmt)
    announcements = res.scalars().all()
    if not announcements:
        return [
            {
                "id": "anc-1",
                "title": "Welcome to New Academic Year 2025-2026",
                "content": "Department of CSE welcomes all 2nd, 3rd, and 4th year students to the new semester.",
                "author_name": "Dr. Suresh Iyer (HOD)",
                "created_at": datetime.now(timezone.utc).isoformat()
            }
        ]
    return announcements
