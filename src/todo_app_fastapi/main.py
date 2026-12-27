from contextlib import asynccontextmanager
from datetime import date

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from .database import (
    create_task as create_task_record,
    create_tasks_table,
    delete_task as delete_task_record,
    get_tasks,
    update_task_status,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_tasks_table()
    yield


app = FastAPI(lifespan=lifespan)

@app.get("/")
def home():
    return "running you fastapi"


class TaskCreate(BaseModel):
    task: str
    status: str = "pending"


class TaskUpdate(BaseModel):
    task: str = Field(min_length=1, strip_whitespace=True)
    status: str


@app.post("/tasks")
def create_task(new_task: TaskCreate):
    task_dict = create_task_record(new_task.task, str(date.today()), new_task.status)
    return {"message": "Task created", "task": task_dict}


@app.get("/tasks")
def show_tasks():
    return {"tasks": get_tasks()}

@app.put("/tasks/{task_id}")
def update_status(task_id: int, task_update: TaskUpdate):
    task = update_task_status(task_id, task_update.task, task_update.status)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": f"Task {task_id} updated", "task": task}

@app.delete("/tasks/{task_id}")
def delete_task(task_id: int):
    task = delete_task_record(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": f"Task {task_id} deleted", "task": task}

