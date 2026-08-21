from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel

class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    work_done_so_far: Optional[str] = None
    status: Optional[str] = "Todo"
    priority: Optional[str] = "Medium"
    assigned_to_id: Optional[str] = None
    due_date: Optional[str] = None
    user_key: Optional[str] = None

class TaskUpdate(BaseModel):
    work_done_so_far: Optional[str] = None
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    assigned_to_id: Optional[str] = None
    due_date: Optional[str] = None
    is_completed: Optional[bool] = None

class TaskCommentCreate(BaseModel):
    comment_text: str

class TaskCommentResponse(BaseModel):
    id: str
    task_id: str
    user_id: str
    comment_text: str
    created_at: datetime

    class Config:
        from_attributes = True

class TaskChecklistCreate(BaseModel):
    item_title: str
    is_done: Optional[bool] = False

class TaskResponse(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    status: str
    priority: str
    assigned_by_id: Optional[str] = None
    assigned_to_id: Optional[str] = None
    created_by: Optional[str] = None
    user_key: Optional[str] = None
    due_date: Optional[str] = None
    work_done_so_far: Optional[str] = None
    is_completed: bool
    created_at: datetime

    class Config:
        from_attributes = True
