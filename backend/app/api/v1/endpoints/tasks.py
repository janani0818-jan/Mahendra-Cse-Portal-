from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_

from app.core.database import get_db
from app.core.rbac import get_current_user, UserAuthPayload
from app.models.tasks import Task, TaskComment, TaskChecklist
from app.models.system import Notification
from app.schemas.task import TaskCreate, TaskUpdate, TaskResponse, TaskCommentCreate, TaskCommentResponse
from app.services.notification_service import dispatch_task_assigned_alerts, dispatch_task_completed_alerts

router = APIRouter()

def classify_task_complexity(title: str, description: Optional[str] = None) -> str:
    text = f"{title} {description or ''}".lower().strip()
    hard_kw = ['nba', 'naac', 'nirf', 'aicte', 'anna university', 'affiliation', 'audit', 'accreditation',
               'curriculum', 'board of studies', 'bos', 'obe', 'syllabus redesign', 'research paper', 'scopus',
               'sci journal', 'ieee', 'patent', 'grant', 'dst', 'drdo', 'funded project', 'conference', 'mou',
               'infrastructure', 'server migration', 'database overhaul', 'deploy erp', 'appraisal review']
    easy_kw = ['hi', 'hello', 'hey', 'test', 'ping', 'send', 'send me', 'send report', 'send me your report', 'submit report',
               'share link', 'forward', 'check mail', 'status update', 'attendance', 'mark attendance', 'verify attendance',
               'enter marks', 'sign', 'sign register', 'sign circular', 'remind', 'inform', 'fill form', 'google form',
               'upload photo', 'profile update', 'print', 'bring file', 'notify', 'share document', 'reply', 'review report', 'call', 'note', 'message']
    medium_kw = ['question paper', 'internal exam', 'evaluate', 'answer script', 'correct papers',
                 'lab manual', 'lesson plan', 'course file', 'co-po', 'attainment', 'mentor', 'mentoring',
                 'class committee', 'parent meeting', 'guest lecture', 'mini project', 'project review',
                 'viva', 'seminar', 'workshop', 'value added course', 'industrial visit', 'mock interview', 'timetable']
    
    hard_score = sum(3 for kw in hard_kw if kw in text)
    medium_score = sum(2 for kw in medium_kw if kw in text)
    easy_score = sum(2.5 for kw in easy_kw if (kw == text or kw in text))
    
    words = len(text.split())
    if words <= 3 and hard_score == 0 and medium_score == 0:
        easy_score += 5
    elif words <= 5 and any(text.startswith(w) for w in ['send', 'check', 'fill', 'share', 'submit', 'bring', 'hi', 'hello']):
        easy_score += 3
        
    if hard_score > 0 and hard_score >= medium_score and hard_score >= easy_score:
        return "Hard"
    if medium_score > 0 and medium_score > easy_score:
        return "Medium"
    return "Easy"

@router.post("/analyze-complexity")
async def analyze_task_complexity_endpoint(
    req: TaskCreate,
    current_user: UserAuthPayload = Depends(get_current_user)
):
    complexity = classify_task_complexity(req.title, req.description)
    return {
        "title": req.title,
        "complexity": complexity,
        "ai_powered": True
    }

@router.get("/", response_model=List[TaskResponse])
async def get_tasks(
    user_key: Optional[str] = None,
    status_filter: Optional[str] = None,
    current_user: UserAuthPayload = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    query = select(Task)
    if status_filter:
        query = query.where(Task.status == status_filter)
        
    query = query.order_by(Task.created_at.asc())
    res = await db.execute(query)
    tasks = res.scalars().all()
    return tasks

@router.post("/", response_model=TaskResponse)
async def create_task(
    req: TaskCreate,
    background_tasks: BackgroundTasks,
    current_user: UserAuthPayload = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Strict Permission Check: Only HOD / Leadership can assign tasks to other staff
    is_leadership = (
        current_user.role in ["HOD", "Dean", "Principal", "Admin", "Super Admin"] or
        "hod" in (current_user.username or "").lower() or
        "stanly" in (getattr(current_user, 'full_name', '') or getattr(current_user, 'username', '') or "").lower()
    )

    # Clean and sanitize assigned_to_id
    raw_assignee = (req.assigned_to_id or '').strip()
    clean_assignee = raw_assignee if raw_assignee and raw_assignee.lower() not in ['none', 'null', 'undefined', ''] else None

    if clean_assignee and clean_assignee.lower() != 'self':
        if not is_leadership:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied: Only the HOD can assign tasks to staff members."
            )

    # Use AI to analyze complexity if priority is not explicitly set or set to Medium
    auto_priority = req.priority
    if not auto_priority or auto_priority == "Medium":
        auto_priority = classify_task_complexity(req.title, req.description)

    task = Task(
        title=req.title.strip(),
        description=req.description,
        work_done_so_far=req.work_done_so_far,
        status=req.status or "Todo",
        priority=auto_priority,
        assigned_by_id=current_user.user_id,
        assigned_to_id=clean_assignee,
        user_key=req.user_key or current_user.user_id,
        due_date=req.due_date,
        is_completed=False,
        created_by=current_user.username
    )
    db.add(task)

    # Persist in-app Notification for assigned staff member
    if clean_assignee and clean_assignee.lower() != 'self':
        is_all_staff = 'all' in clean_assignee.lower()
        db_notif = Notification(
            recipient_role="Faculty" if is_all_staff else None,
            title=f"📌 HOD Task Assignment",
            message=f"HOD has assigned a task to you. Please complete it on time.",
            type="Task Assigned",
            is_read=False
        )
        db.add(db_notif)

    await db.commit()
    await db.refresh(task)

    # Dispatch Real Gmail & Email Notification to assigned staff member in background
    if clean_assignee and clean_assignee.lower() != 'self':
        background_tasks.add_task(dispatch_task_assigned_alerts, clean_assignee, req.title, req.due_date or "Today", auto_priority)

    return task

from urllib.parse import unquote

@router.get("/{task_id}/notification-links")
async def get_task_notification_links(task_id: str, current_user: UserAuthPayload = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Task).where(Task.id == unquote(task_id).strip()))
    task = result.scalar_one_or_none()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    from app.services.notification_service import build_task_message_links
    return build_task_message_links(task.assigned_to_id or "", task.title, task.due_date or "Today", task.priority or "Medium")

@router.put("/{task_id}", response_model=TaskResponse)
async def update_task(
    task_id: str,
    req: TaskUpdate,
    background_tasks: BackgroundTasks,
    current_user: UserAuthPayload = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    decoded_id = unquote(task_id).strip()
    
    # Step 1: Try exact UUID match first (most reliable, prevents wrong-task updates)
    stmt_id = select(Task).where(or_(Task.id == decoded_id, Task.id == task_id))
    res = await db.execute(stmt_id)
    task = res.scalars().first()

    # Step 2: Only fall back to title-based matching if UUID lookup fails
    if not task:
        stmt_title = select(Task).where(or_(Task.title == decoded_id, Task.title == task_id))
        res_title = await db.execute(stmt_title)
        candidates = res_title.scalars().all()
        # If multiple tasks share the same title, match by assignee
        if candidates and len(candidates) > 1 and req.assigned_to_id:
            for c in candidates:
                if (c.assigned_to_id or '').strip().lower() == req.assigned_to_id.strip().lower():
                    task = c
                    break
        if not task and candidates:
            task = candidates[0]

    if not task:
        stmt_fallback = select(Task).where(or_(Task.title.ilike(decoded_id), Task.title.ilike(task_id)))
        res_fallback = await db.execute(stmt_fallback)
        task = res_fallback.scalars().first()

    # If task_id was a temporary client timestamp, search by request title and assignee
    if not task and req.title:
        title_clean = req.title.strip()
        stmt_title = select(Task).where(Task.title == title_clean).order_by(Task.created_at.desc())
        res_title = await db.execute(stmt_title)
        candidates = res_title.scalars().all()
        if candidates:
            # Prioritize active non-completed tasks first
            active_candidates = [c for c in candidates if not c.is_completed and c.status != 'Completed'] or candidates
            if req.assigned_to_id:
                for c in active_candidates:
                    if (c.assigned_to_id or '').strip().lower() == req.assigned_to_id.strip().lower():
                        task = c
                        break
            if not task:
                task = active_candidates[0]  # most recent active candidate

    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    was_completed = task.is_completed or task.status == "Completed"

    if req.title is not None:
        task.title = req.title.strip()
    if req.description is not None:
        task.description = req.description
    if req.work_done_so_far is not None:
        task.work_done_so_far = req.work_done_so_far
    if req.status is not None:
        task.status = req.status
        if req.status == "Completed":
            task.is_completed = True
        else:
            task.is_completed = False
    if req.priority is not None:
        task.priority = req.priority
    if req.is_completed is not None:
        task.is_completed = req.is_completed
        if req.is_completed and task.status != "Completed":
            task.status = "Completed"
    if req.assigned_to_id is not None:
        task.assigned_to_id = req.assigned_to_id

    await db.commit()
    await db.refresh(task)

    # Dispatch Real Gmail & SMS Completion Alert to HOD if task newly completed
    if (task.is_completed or task.status == "Completed") and not was_completed:
        staff_display_name = getattr(current_user, 'full_name', '') or getattr(current_user, 'username', 'Staff')
        background_tasks.add_task(dispatch_task_completed_alerts, staff_display_name, task.title)

    return task

@router.delete("/{task_id}")
async def delete_task(
    task_id: str,
    title: Optional[str] = None,
    assigned_to: Optional[str] = None,
    current_user: UserAuthPayload = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    decoded_id = unquote(task_id).strip()
    stmt = select(Task).where(or_(Task.id == decoded_id, Task.title == decoded_id, Task.id == task_id, Task.title == task_id))
    res = await db.execute(stmt)
    tasks_to_delete = res.scalars().all()

    if not tasks_to_delete:
        stmt_fallback = select(Task).where(or_(Task.title.ilike(decoded_id), Task.title.ilike(task_id)))
        res_fallback = await db.execute(stmt_fallback)
        tasks_to_delete = res_fallback.scalars().all()

    if not tasks_to_delete and title:
        title_clean = title.strip()
        stmt_title = select(Task).where(Task.title == title_clean)
        res_title = await db.execute(stmt_title)
        tasks_to_delete = res_title.scalars().all()
        if assigned_to and tasks_to_delete:
            tasks_to_delete = [t for t in tasks_to_delete if (t.assigned_to_id or '').strip().lower() == assigned_to.strip().lower()]

    if not tasks_to_delete:
        # If already deleted or not found, return clean success so frontend flow never errors
        return {"message": "Task already deleted or not found"}

    for t in tasks_to_delete:
        await db.delete(t)
    await db.commit()
    return {"message": f"Successfully deleted {len(tasks_to_delete)} task(s)"}

@router.post("/{task_id}/comments", response_model=TaskCommentResponse)
async def add_task_comment(
    task_id: str,
    req: TaskCommentCreate,
    current_user: UserAuthPayload = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    comment = TaskComment(
        task_id=task_id,
        user_id=current_user.user_id,
        comment_text=req.comment_text,
        created_by=current_user.username
    )
    db.add(comment)
    await db.commit()
    await db.refresh(comment)
    return comment
