from app.models.base import AuditMixin
from app.models.auth import Role, Permission, RolePermission, User, UserSession, LoginLog, LogoutLog
from app.models.academic import Department, AcademicYear, Semester, Section, Course
from app.models.users import Student, Staff, StudentProfile, StaffProfile
from app.models.placement import Placement, PlacementDrive, DriveRound, TrainingProgram, TrainingAssessment, AssessmentMark, CSVImportLog
from app.models.tasks import Task, TaskComment, TaskChecklist
from app.models.system import Notification, Announcement, Attendance, AuditLog, UploadedFile

from app.models.faculty_academic import FacultyAssessmentMark

from app.models.events import Event
