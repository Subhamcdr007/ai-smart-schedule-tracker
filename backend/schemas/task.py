from datetime import date
from typing import Literal, Optional

from pydantic import BaseModel, Field


class TaskCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    due_date: Optional[date] = None
    priority: Literal["Low", "Medium", "High"] = "Medium"
    category: Optional[str] = Field(default="General", max_length=30)


class TaskUpdate(BaseModel):
    # Every field is optional so the client can update only what changed
    # (a partial update). The route checks each field for None.
    title: Optional[str] = Field(default=None, min_length=3, max_length=200)
    status: Optional[Literal["Pending", "In Progress", "Completed"]] = None
    due_date: Optional[date] = None
    priority: Optional[Literal["Low", "Medium", "High"]] = None
    category: Optional[str] = Field(default=None, max_length=30)
