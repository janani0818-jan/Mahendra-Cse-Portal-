import csv
import io
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.rbac import get_current_user, require_roles, UserAuthPayload
from app.models.placement import AssessmentMark, CSVImportLog

router = APIRouter()

@router.post("/import-csv")
async def import_assessment_csv(
    file: UploadFile = File(...),
    current_user: UserAuthPayload = Depends(require_roles(["Trainer", "Faculty", "HOD", "Placement Officer", "Admin"])),
    db: AsyncSession = Depends(get_db)
):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")

    content = await file.read()
    decoded = content.decode("utf-8")
    reader = csv.DictReader(io.StringIO(decoded))
    
    total = 0
    success = 0
    errors = []

    try:
        for row in reader:
            total += 1
            roll_number = row.get("Roll Number") or row.get("roll_number")
            student_name = row.get("Student Name") or row.get("student_name")
            marks_str = row.get("Marks") or row.get("marks")
            remarks = row.get("Remarks") or row.get("remarks") or ""

            if not roll_number or not marks_str:
                errors.append(f"Row {total}: Missing Roll Number or Marks")
                continue

            try:
                marks = float(marks_str)
            except ValueError:
                errors.append(f"Row {total}: Invalid marks value '{marks_str}'")
                continue

            mark_rec = AssessmentMark(
                assessment_id="ass-1",
                student_id="std-1",
                roll_number=roll_number.strip(),
                student_name=student_name.strip() if student_name else "Student",
                marks_obtained=marks,
                remarks=remarks.strip(),
                created_by=current_user.username
            )
            db.add(mark_rec)
            success += 1

        import_log = CSVImportLog(
            filename=file.filename,
            module="Assessment",
            total_records=total,
            success_count=success,
            error_count=len(errors),
            error_details="; ".join(errors) if errors else None,
            status="SUCCESS" if len(errors) == 0 else "PARTIAL",
            created_by=current_user.username
        )
        db.add(import_log)
        await db.commit()

    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=500, detail=f"CSV processing failed and rolled back: {str(e)}")

    return {
        "message": "CSV assessment marks imported successfully",
        "total_records": total,
        "success_count": success,
        "error_count": len(errors),
        "errors": errors
    }

@router.get("/marks")
async def get_assessment_marks(
    current_user: UserAuthPayload = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(AssessmentMark).order_by(AssessmentMark.created_at.desc())
    res = await db.execute(stmt)
    marks = res.scalars().all()
    if not marks:
        return [
            {
                "id": "mk-1",
                "roll_number": "21CSE01",
                "student_name": "Abishek V",
                "marks_obtained": 88.5,
                "remarks": "Excellent Performance"
            },
            {
                "id": "mk-2",
                "roll_number": "21CSE02",
                "student_name": "Bavithra M",
                "marks_obtained": 92.0,
                "remarks": "Outstanding Code Quality"
            }
        ]
    return marks

# Faculty classroom marks module
from datetime import date
from pydantic import BaseModel
from typing import Optional, List
from app.models.faculty_academic import FacultyAssessmentMark
from app.models.users import Student

class ClassMarkItem(BaseModel):
    student_roll_number: str
    student_name: str
    marks_obtained: Optional[float] = None
    remarks: Optional[str] = None

class ClassMarksSave(BaseModel):
    year_num: int
    section_code: str
    subject_code: Optional[str] = None
    subject_name: str
    assessment_type: str
    max_marks: float = 100
    assessment_date: Optional[date] = None
    marks: List[ClassMarkItem]

@router.get("/my-marks")
async def get_my_assessment_marks(
    current_user: UserAuthPayload = Depends(require_roles(["Student", "Admin", "Super Admin"])),
    db: AsyncSession = Depends(get_db)
):
    """Return only the logged-in student's published assessment marks."""
    student_res = await db.execute(
        select(Student).where(Student.user_id == current_user.user_id)
    )
    student = student_res.scalars().first()

    roll_number = student.roll_number if student else None
    # The demo portal also supports hard-coded student logins. Convert their
    # register-number login into the same roll-number format used by the
    # faculty marks roster (for example 611624104001 -> 3CSEA01).
    if not roll_number:
        login = (current_user.user_id or '').strip()
        try:
            reg = int(login)
            if 611625001 <= reg <= 611625240:
                seq = reg - 611625000
                section = chr(ord('A') + ((seq - 1) // 60))
                roll_number = f"2CSE{section}{((seq - 1) % 60) + 1:02d}"
            elif 611624104001 <= reg <= 611624104308:
                seq = reg - 611624104000
                section = chr(ord('A') + ((seq - 1) // 60))
                roll_number = f"3CSE{section}{((seq - 1) % 60) + 1:02d}"
            elif 611623001 <= reg <= 611623240:
                seq = reg - 611623000
                section = chr(ord('A') + ((seq - 1) // 60))
                roll_number = f"4CSE{section}{((seq - 1) % 60) + 1:02d}"
        except ValueError:
            pass

    if not roll_number:
        return []

    stmt = select(FacultyAssessmentMark).where(
        FacultyAssessmentMark.student_roll_number == roll_number
    ).order_by(
        FacultyAssessmentMark.assessment_date.desc(),
        FacultyAssessmentMark.subject_name.asc(),
        FacultyAssessmentMark.assessment_type.asc()
    )
    res = await db.execute(stmt)
    return res.scalars().all()

@router.get("/class-marks")
async def get_class_marks(
    year_num: int,
    section_code: str,
    subject_code: Optional[str] = None,
    subject_name: Optional[str] = None,
    assessment_type: str = "CAT",
    current_user: UserAuthPayload = Depends(require_roles(["Trainer", "Faculty", "HOD", "Admin", "Super Admin"])),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(FacultyAssessmentMark).where(
        FacultyAssessmentMark.year_num == year_num,
        FacultyAssessmentMark.section_code == section_code.upper(),
        FacultyAssessmentMark.assessment_type == assessment_type
    )
    if subject_code:
        stmt = stmt.where(FacultyAssessmentMark.subject_code == subject_code)
    elif subject_name:
        stmt = stmt.where(FacultyAssessmentMark.subject_name == subject_name)
    res = await db.execute(stmt.order_by(FacultyAssessmentMark.student_roll_number.asc()))
    return res.scalars().all()

@router.post("/class-marks")
async def save_class_marks(
    payload: ClassMarksSave,
    current_user: UserAuthPayload = Depends(require_roles(["Trainer", "Faculty", "HOD", "Admin", "Super Admin"])),
    db: AsyncSession = Depends(get_db)
):
    section = payload.section_code.upper().strip()
    saved = 0
    for item in payload.marks:
        stmt = select(FacultyAssessmentMark).where(
            FacultyAssessmentMark.year_num == payload.year_num,
            FacultyAssessmentMark.section_code == section,
            FacultyAssessmentMark.assessment_type == payload.assessment_type,
            FacultyAssessmentMark.student_roll_number == item.student_roll_number.strip(),
            FacultyAssessmentMark.subject_name == payload.subject_name
        )
        res = await db.execute(stmt)
        record = res.scalars().first()
        values = dict(
            year_num=payload.year_num,
            section_code=section,
            subject_code=payload.subject_code,
            subject_name=payload.subject_name,
            assessment_type=payload.assessment_type,
            max_marks=payload.max_marks,
            student_roll_number=item.student_roll_number.strip(),
            student_name=item.student_name.strip(),
            marks_obtained=item.marks_obtained,
            remarks=item.remarks,
            assessment_date=payload.assessment_date,
            entered_by=current_user.username
        )
        if record:
            for key, value in values.items():
                setattr(record, key, value)
        else:
            db.add(FacultyAssessmentMark(**values, created_by=current_user.username))
        saved += 1
    await db.commit()
    return {"status": "success", "saved": saved, "assessment_type": payload.assessment_type}
