from sqlalchemy import Column, String, ForeignKey, Text, DateTime, Boolean
from app.core.database import Base
from app.models.base import AuditMixin

class Task(Base, AuditMixin):
    __tablename__ = "tasks"
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    work_done_so_far = Column(Text, nullable=True)
    status = Column(String(50), default="Todo")  # Todo, In Progress, Review, Completed, Blocked
    priority = Column(String(20), default="Medium")  # Low, Medium, High, Urgent
    assigned_by_id = Column(String(255), nullable=True)
    assigned_to_id = Column(String(255), nullable=True)
    user_key = Column(String(100), index=True, nullable=True)  # Backward compatible key for personal task manager
    due_date = Column(String(100), nullable=True)
    is_completed = Column(Boolean, default=False)

class TaskComment(Base, AuditMixin):
    __tablename__ = "task_comments"
    task_id = Column(String(36), ForeignKey("tasks.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    comment_text = Column(Text, nullable=False)

class TaskChecklist(Base, AuditMixin):
    __tablename__ = "task_checklists"
    task_id = Column(String(36), ForeignKey("tasks.id", ondelete="CASCADE"), nullable=False)
    item_title = Column(String(255), nullable=False)
    is_done = Column(Boolean, default=False)
