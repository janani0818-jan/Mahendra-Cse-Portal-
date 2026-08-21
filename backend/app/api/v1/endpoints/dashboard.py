from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.rbac import get_current_user, UserAuthPayload

router = APIRouter()

@router.get("/principal")
async def get_principal_dashboard_analytics(
    current_user: UserAuthPayload = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    return {
        "overall_stats": {
            "total_students": 360,
            "total_faculty": 34,
            "placement_percentage": 94.2,
            "active_drives": 12,
            "avg_package_lpa": 6.8
        },
        "department_analytics": [
            {"department": "Computer Science & Engineering", "students": 360, "placed": 339, "pass_percentage": 98.5},
            {"department": "Information Technology", "students": 240, "placed": 218, "pass_percentage": 96.2},
            {"department": "AI & Data Science", "students": 180, "placed": 165, "pass_percentage": 97.0}
        ],
        "top_recruiters": ["TCS", "Zoho", "Cognizant", "Wipro", "Accenture", "Infosys"]
    }

@router.get("/hod")
async def get_hod_dashboard_analytics(
    current_user: UserAuthPayload = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    return {
        "cse_stats": {
            "total_cse_students": 360,
            "second_year": 120,
            "third_year": 120,
            "final_year": 120,
            "active_tasks": 18,
            "pending_reviews": 5
        },
        "faculty_status_count": {
            "Active": 28,
            "Away": 3,
            "Busy": 2,
            "Inactive": 1
        },
        "recent_placement_drives": [
            {"company": "Zoho Corporation", "date": "2026-08-15", "registered": 110, "status": "Ongoing"},
            {"company": "TCS Digital", "date": "2026-08-20", "registered": 120, "status": "Upcoming"}
        ]
    }

@router.get("/staff")
async def get_staff_dashboard_analytics(
    current_user: UserAuthPayload = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    return {
        "my_tasks_summary": {
            "todo": 4,
            "in_progress": 2,
            "review": 1,
            "completed": 12
        },
        "assigned_classes": [
            {"subject": "CS8591 - Computer Networks", "year": 3, "section": "A", "students_count": 60},
            {"subject": "CS8080 - Artificial Intelligence", "year": 4, "section": "B", "students_count": 58}
        ]
    }

@router.get("/student")
async def get_student_dashboard_analytics(
    current_user: UserAuthPayload = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    return {
        "student_info": {
            "name": current_user.username,
            "roll_number": "22CSE01",
            "year": 3,
            "section": "A",
            "cgpa": "8.75"
        },
        "attendance_percentage": 92.4,
        "assessments_count": 8,
        "avg_assessment_score": 88.0,
        "eligible_drives": 6
    }
