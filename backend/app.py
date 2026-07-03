from fastapi import FastAPI
from routes.tasks import router as task_router

app = FastAPI(
    title="AI Smart Schedule Tracker",
    version="1.0"
)

app.include_router(task_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to AI Smart Schedule Tracker"
    }

@app.get("/health")
def health():
    return {
        "status": "Running",
        "project": "AI Smart Schedule Tracker",
        "version": "1.0"
    }
from database import engine, Base

import models.task

Base.metadata.create_all(bind=engine)