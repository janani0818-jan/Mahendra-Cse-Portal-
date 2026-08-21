from sqlalchemy import Column, String, Integer, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.models.base import AuditMixin

class Student(Base, AuditMixin):
    __tablename__ = "students"
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    roll_number = Column(String(50), unique=True, index=True, nullable=False)
    register_number = Column(String(50), unique=True, index=True, nullable=False)
    department_id = Column(String(36), ForeignKey("departments.id"), nullable=False)
    section_id = Column(String(36), ForeignKey("sections.id"), nullable=True)
    year = Column(Integer, nullable=False)  # 2, 3, 4
    email = Column(String(255), nullable=False)
    phone = Column(String(20), nullable=True)
    parent_name = Column(String(150), nullable=True)
    parent_phone = Column(String(20), nullable=True)
    placement_status = Column(String(50), default="Not Placed")
    training_status = Column(String(50), default="In Progress")
    
    user = relationship("User")
    department = relationship("Department")

class Staff(Base, AuditMixin):
    __tablename__ = "staff"
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    employee_id = Column(String(50), unique=True, index=True, nullable=False)
    department_id = Column(String(36), ForeignKey("departments.id"), nullable=False)
    designation = Column(String(100), nullable=False)  # HOD, Professor, Assistant Professor, etc.
    specialization = Column(String(255), nullable=True)
    experience_years = Column(Integer, default=0)
    status = Column(String(20), default="Active")  # Active, Away, Inactive, Busy
    
    user = relationship("User")
    department = relationship("Department")

class StudentProfile(Base, AuditMixin):
    __tablename__ = "student_profiles"
    student_id = Column(String(36), ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    bio = Column(Text, nullable=True)
    avatar_url = Column(String(500), nullable=True)
    cgpa = Column(String(10), default="0.0")

class StaffProfile(Base, AuditMixin):
    __tablename__ = "staff_profiles"
    staff_id = Column(String(36), ForeignKey("staff.id", ondelete="CASCADE"), nullable=False)
    bio = Column(Text, nullable=True)
    qualification = Column(String(255), nullable=True)
    office_location = Column(String(255), nullable=True)
    avatar_url = Column(String(500), nullable=True)
