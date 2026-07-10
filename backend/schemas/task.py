from pydantic import BaseModel
from typing import Optional
from datetime import date


class TaskCreate(BaseModel):
    title: str
    due_date: Optional[date] = None
    priority: Optional[str] = "Medium"
    category: Optional[str] = "General"


class TaskUpdate(BaseModel):
    title: str
    status: str
    due_date: Optional[date] = None
    priority: Optional[str] = "Medium"
    category: Optional[str] = "General"