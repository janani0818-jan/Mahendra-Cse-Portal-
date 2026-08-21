from sqlalchemy import Column, String, Integer, ForeignKey, Text, Float, DateTime
from app.core.database import Base
from app.models.base import AuditMixin

class Placement(Base, AuditMixin):
    __tablename__ = "placements"
    student_id = Column(String(36), ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    company_name = Column(String(150), nullable=False)
    job_role = Column(String(150), nullable=False)
    package_lpa = Column(Float, nullable=False)
    offer_letter_url = Column(String(500), nullable=True)
    status = Column(String(50), default="Offered")

class PlacementDrive(Base, AuditMixin):
    __tablename__ = "placement_drives"
    company_name = Column(String(150), nullable=False)
    role_title = Column(String(150), nullable=False)
    package_details = Column(String(100), nullable=False)
    drive_date = Column(DateTime, nullable=False)
    eligibility_criteria = Column(Text, nullable=True)
    status = Column(String(50), default="Upcoming")  # Upcoming, Ongoing, Completed

class DriveRound(Base, AuditMixin):
    __tablename__ = "drive_rounds"
    drive_id = Column(String(36), ForeignKey("placement_drives.id", ondelete="CASCADE"), nullable=False)
    round_number = Column(Integer, nullable=False)
    title = Column(String(150), nullable=False)
    description = Column(Text, nullable=True)

class TrainingProgram(Base, AuditMixin):
    __tablename__ = "training_programs"
    title = Column(String(200), nullable=False)
    trainer_name = Column(String(150), nullable=False)
    start_date = Column(DateTime, nullable=False)
    duration_days = Column(Integer, default=7)
    target_year = Column(Integer, default=4)
    status = Column(String(50), default="Active")

class TrainingAssessment(Base, AuditMixin):
    __tablename__ = "training_assessments"
    training_id = Column(String(36), ForeignKey("training_programs.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(200), nullable=False)
    max_marks = Column(Float, default=100.0)

class AssessmentMark(Base, AuditMixin):
    __tablename__ = "assessment_marks"
    assessment_id = Column(String(36), ForeignKey("training_assessments.id", ondelete="CASCADE"), nullable=False)
    student_id = Column(String(36), ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    roll_number = Column(String(50), nullable=False)
    student_name = Column(String(150), nullable=False)
    marks_obtained = Column(Float, nullable=False)
    remarks = Column(Text, nullable=True)

class CSVImportLog(Base, AuditMixin):
    __tablename__ = "csv_import_logs"
    filename = Column(String(255), nullable=False)
    module = Column(String(50), default="Assessment")
    total_records = Column(Integer, default=0)
    success_count = Column(Integer, default=0)
    error_count = Column(Integer, default=0)
    error_details = Column(Text, nullable=True)
    status = Column(String(20), default="SUCCESS")
