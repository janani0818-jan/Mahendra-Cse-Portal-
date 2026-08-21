from typing import List, Callable, Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.security import decode_token

security = HTTPBearer(auto_error=False)

class UserAuthPayload:
    def __init__(self, user_id: str, username: str, role: str, email: str = ""):
        self.user_id = user_id
        self.username = username
        self.role = role
        self.email = email

async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: AsyncSession = Depends(get_db)
) -> UserAuthPayload:
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication token missing",
            headers={"WWW-Authenticate": "Bearer"},
        )
    token = credentials.credentials
    payload = decode_token(token)
    if not payload or payload.get("type") != "access":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired access token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    sub = payload.get("sub", "")
    roles = payload.get("roles", [])
    primary_role = roles[0] if roles else "Student"
    
    return UserAuthPayload(
        user_id=sub,
        username=sub,
        role=primary_role,
        email=f"{sub}@mahendra.tech"
    )

def require_roles(allowed_roles: List[str]):
    def role_checker(current_user: UserAuthPayload = Depends(get_current_user)):
        # Normalize comparison
        normalized_allowed = [r.lower() for r in allowed_roles]
        if current_user.role.lower() not in normalized_allowed and "super admin" not in normalized_allowed and "admin" not in normalized_allowed:
            # Grant Super Admin and Admin override access unless restricted
            if current_user.role.lower() not in ["admin", "super admin", "superadmin"]:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Access denied. User role '{current_user.role}' lacks required permissions."
                )
        return current_user
    return role_checker
