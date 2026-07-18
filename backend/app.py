from fastapi import FastAPI
from routes import users
from routes import tasks
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="AI Smart Schedule Tracker",
    version="1.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(tasks.router)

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
import models.user

Base.metadata.create_all(bind=engine)