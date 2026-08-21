from sqlalchemy import Column, String, Integer, ForeignKey
from app.core.database import Base
from app.models.base import AuditMixin

class Department(Base, AuditMixin):
    __tablename__ = "departments"
    code = Column(String(20), unique=True, index=True, nullable=False)
    name = Column(String(150), nullable=False)
    hod_name = Column(String(150), nullable=True)

class AcademicYear(Base, AuditMixin):
    __tablename__ = "academic_years"
    year_code = Column(String(20), unique=True, nullable=False)  # e.g., 2025-2026
    start_year = Column(Integer, nullable=False)
    end_year = Column(Integer, nullable=False)
    is_current = Column(String(10), default="YES")

class Semester(Base, AuditMixin):
    __tablename__ = "semesters"
    semester_number = Column(Integer, nullable=False) # 1 to 8
    name = Column(String(50), nullable=False)

class Section(Base, AuditMixin):
    __tablename__ = "sections"
    name = Column(String(10), nullable=False)  # A, B, C, D
    department_id = Column(String(36), ForeignKey("departments.id"), nullable=False)
    year = Column(Integer, nullable=False)  # 2, 3, 4

class Course(Base, AuditMixin):
    __tablename__ = "courses"
    code = Column(String(20), unique=True, index=True, nullable=False)
    title = Column(String(255), nullable=False)
    department_id = Column(String(36), ForeignKey("departments.id"), nullable=False)
    credits = Column(Integer, default=3)

class TimetableEntry(Base, AuditMixin):
    __tablename__ = "timetable_entries"
    year_num = Column(Integer, nullable=False, index=True)  # 2, 3, 4
    section_code = Column(String(10), nullable=False, index=True)  # A, B, C, D
    day_of_week = Column(String(20), nullable=False)  # Monday - Saturday
    period_number = Column(Integer, nullable=False)  # 1 - 7
    period_time = Column(String(50), nullable=True)  # e.g., '9:15-10:05'
    subject_code = Column(String(20), nullable=True)
    subject_name = Column(String(150), nullable=False)
    faculty_name = Column(String(150), nullable=False)
    room_number = Column(String(50), default="CSE Room 302")

