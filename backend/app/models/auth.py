from sqlalchemy import Column, String, ForeignKey, Integer, DateTime, Text
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.models.base import AuditMixin

class Role(Base, AuditMixin):
    __tablename__ = "roles"
    code = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(100), nullable=False)
    description = Column(String(255), nullable=True)
    priority = Column(Integer, default=10)

class Permission(Base, AuditMixin):
    __tablename__ = "permissions"
    code = Column(String(100), unique=True, index=True, nullable=False)
    category = Column(String(50), nullable=False)
    description = Column(String(255), nullable=True)

class RolePermission(Base, AuditMixin):
    __tablename__ = "role_permissions"
    role_id = Column(String(36), ForeignKey("roles.id", ondelete="CASCADE"), nullable=False)
    permission_id = Column(String(36), ForeignKey("permissions.id", ondelete="CASCADE"), nullable=False)

class User(Base, AuditMixin):
    __tablename__ = "users"
    username = Column(String(100), unique=True, index=True, nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role_id = Column(String(36), ForeignKey("roles.id"), nullable=False)
    
    role = relationship("Role")

class UserSession(Base, AuditMixin):
    __tablename__ = "user_sessions"
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    refresh_token = Column(Text, nullable=False)
    ip_address = Column(String(50), nullable=True)
    user_agent = Column(Text, nullable=True)
    expires_at = Column(DateTime, nullable=False)

class LoginLog(Base, AuditMixin):
    __tablename__ = "login_logs"
    user_id = Column(String(36), nullable=True)
    username_entered = Column(String(100), nullable=False)
    ip_address = Column(String(50), nullable=True)
    browser = Column(String(100), nullable=True)
    operating_system = Column(String(100), nullable=True)
    device = Column(String(100), nullable=True)
    status = Column(String(20), nullable=False, default="SUCCESS")
    login_time = Column(DateTime, nullable=False)

class LogoutLog(Base, AuditMixin):
    __tablename__ = "logout_logs"
    user_id = Column(String(36), nullable=False)
    username = Column(String(100), nullable=False)
    ip_address = Column(String(50), nullable=True)
    logout_time = Column(DateTime, nullable=False)
    session_duration_seconds = Column(Integer, nullable=True)
