from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import date
from models.user import User


class TaskCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    due_date: Optional[date] = None
    priority: Literal["Low", "Medium", "High"] = "Medium"
    category: Optional[str] = Field(default="General", max_length=30)


class TaskUpdate(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    status: Literal["Pending", "In Progress", "Completed"]
    due_date: Optional[date] = None
    priority: Literal["Low", "Medium", "High"] = "Medium"
    category: Optional[str] = Field(default="General", max_length=30)
