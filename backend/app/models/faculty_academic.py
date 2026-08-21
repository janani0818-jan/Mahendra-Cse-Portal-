from sqlalchemy import Column, String, Integer, Float, Text, Date
from app.core.database import Base
from app.models.base import AuditMixin

class FacultyAssessmentMark(Base, AuditMixin):
    __tablename__ = "faculty_assessment_marks"
    year_num = Column(Integer, nullable=False, index=True)
    section_code = Column(String(10), nullable=False, index=True)
    subject_code = Column(String(50), nullable=True, index=True)
    subject_name = Column(String(150), nullable=False)
    assessment_type = Column(String(50), nullable=False, index=True)
    max_marks = Column(Float, default=100)
    student_roll_number = Column(String(50), nullable=False, index=True)
    student_name = Column(String(150), nullable=False)
    marks_obtained = Column(Float, nullable=True)
    remarks = Column(Text, nullable=True)
    assessment_date = Column(Date, nullable=True)
    entered_by = Column(String(150), nullable=True)
