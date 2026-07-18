from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import asc, desc

from database import get_db
from models.task import Task
from schemas.task import TaskCreate, TaskUpdate
from models.user import User
from auth import get_current_user

router = APIRouter()


from typing import Optional

@router.get("/tasks")
def get_tasks(
    status: Optional[str] = None,
    title: Optional[str] = None,
    limit: int = 10,
    offset: int = 0,
    sort_by: Optional[str] = None,
    order: str = "asc",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    query = db.query(Task).filter(
    Task.user_id == current_user.id
)

    if status:
        query = query.filter(Task.status == status)

    if title:
        query = query.filter(Task.title.ilike(f"%{title}%"))

    
    if title:
        query = query.filter(Task.title.ilike(f"%{title}%"))

    # Sorting
    if sort_by == "title":
        query = query.order_by(desc(Task.title) if order == "desc" else asc(Task.title))

    elif sort_by == "status":
        query = query.order_by(desc(Task.status) if order == "desc" else asc(Task.status))

    elif sort_by == "due_date":
        query = query.order_by(desc(Task.due_date) if order == "desc" else asc(Task.due_date))

    elif sort_by == "priority":
        query = query.order_by(desc(Task.priority) if order == "desc" else asc(Task.priority))

    tasks = query.offset(offset).limit(limit).all()

    return tasks
@router.post("/tasks")
def create_task(
    task: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_task = Task(
        title=task.title,
        due_date=task.due_date,
        priority=task.priority,
        category=task.category,
        user_id=current_user.id
    )

    db.add(new_task)
    db.commit()
    db.refresh(new_task)

    return {
        "message": "Task created successfully",
        "task": new_task
    }
@router.put("/tasks/{task_id}")
def update_task(
    task_id: int,
    task: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_task = db.query(Task).filter(
        Task.id == task_id,
        Task.user_id == current_user.id
    ).first()

    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")

    if task.title is not None:
        db_task.title = task.title

    if task.due_date is not None:
        db_task.due_date = task.due_date

    if task.priority is not None:
        db_task.priority = task.priority

    if task.category is not None:
        db_task.category = task.category

    if task.status is not None:
        db_task.status = task.status

    db.commit()
    db.refresh(db_task)

    return {
        "message": "Task updated successfully",
        "task": db_task
    }

@router.delete("/tasks/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_task = db.query(Task).filter(
        Task.id == task_id,
        Task.user_id == current_user.id
    ).first()

    if not db_task:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    db.delete(db_task)
    db.commit()

    return {
        "message": "Task deleted successfully"
    }
@router.get("/tasks/stats")
def get_task_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    total_tasks = db.query(Task).filter(
        Task.user_id == current_user.id
    ).count()

    pending_tasks = db.query(Task).filter(
        Task.user_id == current_user.id,
        Task.status == "Pending"
    ).count()

    completed_tasks = db.query(Task).filter(
        Task.user_id == current_user.id,
        Task.status == "Completed"
    ).count()

    return {
        "total_tasks": total_tasks,
        "pending_tasks": pending_tasks,
        "completed_tasks": completed_tasks
    }

@router.put("/tasks/{task_id}/complete")
def complete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    task = db.query(Task).filter(
        Task.id == task_id,
        Task.user_id == current_user.id
    ).first()

    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    task.status = "Completed"

    db.commit()
    db.refresh(task)

    return {
        "message": "Task marked as completed",
        "task": task
    }