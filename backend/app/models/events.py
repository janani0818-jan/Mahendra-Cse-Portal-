from sqlalchemy import Column, String, Text, DateTime
from app.core.database import Base
from app.models.base import AuditMixin

class Event(Base, AuditMixin):
    __tablename__ = "events"
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    event_date = Column(DateTime, nullable=False)
    venue = Column(String(200), nullable=True)
    organizer = Column(String(200), nullable=True)
    registration_url = Column(String(1000), nullable=True)
    event_url = Column(String(1000), nullable=True)
    target_role = Column(String(50), default="ALL")
