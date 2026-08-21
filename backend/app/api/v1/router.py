from fastapi import APIRouter

from app.api.v1.endpoints import (
    auth,
    users,
    students,
    staff,
    placements,
    training,
    assessments,
    tasks,
    notifications,
    dashboard,
    reports,
    timetable,
    events
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(students.router, prefix="/students", tags=["Student Module"])
api_router.include_router(staff.router, prefix="/staff", tags=["Staff Module"])
api_router.include_router(placements.router, prefix="/placements", tags=["Placements"])
api_router.include_router(training.router, prefix="/training", tags=["Training Programs"])
api_router.include_router(assessments.router, prefix="/assessments", tags=["Assessments & CSV"])
api_router.include_router(tasks.router, prefix="/tasks", tags=["Tasks & Jira Board"])
api_router.include_router(notifications.router, prefix="/notifications", tags=["Notifications"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboards"])
api_router.include_router(reports.router, prefix="/reports", tags=["Reports & Analytics"])
api_router.include_router(timetable.router, prefix="/academic/timetable", tags=["Academic Timetables"])


api_router.include_router(events.router, prefix="/events", tags=["Events"])
