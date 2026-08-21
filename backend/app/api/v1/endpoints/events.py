from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, HttpUrl
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.rbac import get_current_user, UserAuthPayload
from app.models.events import Event

router = APIRouter()

class EventCreate(BaseModel):
    title: str
    description: Optional[str] = None
    event_date: datetime
    venue: Optional[str] = None
    organizer: Optional[str] = None
    registration_url: Optional[HttpUrl] = None
    event_url: Optional[HttpUrl] = None
    target_role: str = "ALL"

class EventResponse(EventCreate):
    id: str
    created_at: datetime
    class Config:
        from_attributes = True

def can_manage(user: UserAuthPayload) -> bool:
    return user.role in ["HOD", "Admin", "Principal", "Dean", "Super Admin"] or "hod" in (user.username or "").lower()

@router.get("/", response_model=List[EventResponse])
async def list_events(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Event).where(Event.is_active == True).order_by(Event.event_date.asc()))
    return result.scalars().all()

@router.post("/", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
async def create_event(req: EventCreate, current_user: UserAuthPayload = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    if not can_manage(current_user):
        raise HTTPException(status_code=403, detail="Only HOD/leadership can create events")
    event = Event(
        title=req.title.strip(), description=req.description, event_date=req.event_date,
        venue=req.venue, organizer=req.organizer, registration_url=str(req.registration_url) if req.registration_url else None,
        event_url=str(req.event_url) if req.event_url else None, target_role=req.target_role,
        created_by=current_user.username
    )
    db.add(event)
    await db.commit()
    await db.refresh(event)
    return event

@router.delete("/{event_id}")
async def delete_event(event_id: str, current_user: UserAuthPayload = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    if not can_manage(current_user):
        raise HTTPException(status_code=403, detail="Only HOD/leadership can delete events")
    result = await db.execute(select(Event).where(Event.id == event_id))
    event = result.scalar_one_or_none()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    event.is_active = False
    await db.commit()
    return {"status": "deleted"}
