from fastapi import FastAPI
from datetime import datetime
from pydantic import BaseModel, Field
from datetime import date

app = FastAPI()

@app.get("/")
def home():
    return "running you fastapi"

# 1. Blank in-memory database
todo_list = []

# Removed 'date' so the API generates it automatically
class TaskCreate(BaseModel):
    task: str
    status: str = "pending"

# 2. CREATE: Add a new task with automatic current date
@app.post("/tasks")
def create_task(new_task: TaskCreate):
    new_id = todo_list[-1]["id"] + 1 if todo_list else 1
    task_dict = {
        "id": new_id,
        "task": new_task.task,
        "date": str(date.today()),  # Automatically sets current date (e.g., "2026-12-26")
        "status": new_task.status
    }
    todo_list.append(task_dict)
    return {"message": "Task created", "task": task_dict}

