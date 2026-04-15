from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


class SignupRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    city: Optional[str] = ""
    state: Optional[str] = ""
    role: str = "user"
    worker_id: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class StatusUpdateRequest(BaseModel):
    status: str
    note: Optional[str] = ""


class ReportFilter(BaseModel):
    status: Optional[str] = None
    area: Optional[str] = None
