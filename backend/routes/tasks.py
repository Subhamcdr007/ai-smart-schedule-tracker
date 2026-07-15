from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import asc, desc

from database import get_db
from models.task import Task
from schemas.task import TaskCreate, TaskUpdate
from models.user import User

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
    db: Session = Depends(get_db)
):

    query = db.query(Task)

    if status:
        query = query.filter(Task.status == status)

    if title:
        query = query.filter(Task.title.ilike(f"%{title}%"))

    # Sorting
    if sort_by == "title":
        if order == "desc":
            query = query.order_by(desc(Task.title))
        else:
            query = query.order_by(asc(Task.title))

    elif sort_by == "status":
        if order == "desc":
            query = query.order_by(desc(Task.status))
        else:
            query = query.order_by(asc(Task.status))

    tasks = query.offset(offset).limit(limit).all()

    return tasks
@router.post("/tasks")
def create_task(task: TaskCreate, db: Session = Depends(get_db)):
    new_task = Task(
        title=task.title,
        due_date=task.due_date,
        priority=task.priority,
        category=task.category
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
    updated_task: TaskUpdate,
    db: Session = Depends(get_db)
):
    task = db.query(Task).filter(Task.id == task_id).first()

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    task.title = updated_task.title
    task.status = updated_task.status
    task.due_date = updated_task.due_date
    task.priority = updated_task.priority
    task.category = updated_task.category
    db.commit()
    db.refresh(task)

    return {
        "message": "Task updated successfully",
        "task": task
    }


@router.delete("/tasks/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db)
):
    task = db.query(Task).filter(Task.id == task_id).first()

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    db.delete(task)
    db.commit()

    return {
        "message": "Task deleted successfully"
    }


@router.get("/tasks/stats")
def get_task_stats(
    db: Session = Depends(get_db)
):
    total = db.query(Task).count()

    pending = db.query(Task).filter(Task.status == "Pending").count()

    completed = db.query(Task).filter(Task.status == "Completed").count()

    return {
        "total_tasks": total,
        "pending_tasks": pending,
        "completed_tasks": completed
    }