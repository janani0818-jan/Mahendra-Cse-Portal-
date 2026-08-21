from sqlalchemy import Column, String, ForeignKey, Text, DateTime, Boolean, Integer
from app.core.database import Base
from app.models.base import AuditMixin

class Notification(Base, AuditMixin):
    __tablename__ = "notifications"
    recipient_user_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    recipient_role = Column(String(50), nullable=True)
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), default="INFO")  # Task Assigned, Assessment Uploaded, Placement Added, Announcement
    is_read = Column(Boolean, default=False)

class Announcement(Base, AuditMixin):
    __tablename__ = "announcements"
    title = Column(String(200), nullable=False)
    content = Column(Text, nullable=False)
    target_role = Column(String(50), default="ALL")
    author_name = Column(String(100), default="HOD Office")

class Attendance(Base, AuditMixin):
    __tablename__ = "attendance"
    student_id = Column(String(36), ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    date = Column(DateTime, nullable=False)
    status = Column(String(20), default="Present")  # Present, Absent, On-Leave
    subject_code = Column(String(50), nullable=True)

class AuditLog(Base, AuditMixin):
    __tablename__ = "audit_logs"
    entity_name = Column(String(100), nullable=False)
    record_id = Column(String(36), nullable=False)
    action = Column(String(20), nullable=False)  # INSERT, UPDATE, DELETE
    old_values = Column(Text, nullable=True)
    new_values = Column(Text, nullable=True)
    performed_by = Column(String(100), nullable=False)

class UploadedFile(Base, AuditMixin):
    __tablename__ = "uploaded_files"
    filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_size_bytes = Column(Integer, nullable=False)
    mime_type = Column(String(100), nullable=True)
    uploaded_by = Column(String(100), nullable=False)
