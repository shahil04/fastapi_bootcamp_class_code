from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from datetime import date

from .database import (
    create_task as create_task_record,
    create_tasks_table,
    delete_task as delete_task_record,
    get_tasks,
    update_task_status,
)

app = FastAPI()
create_tasks_table()

@app.get("/")
def home():
    return "running you fastapi"

class TaskCreate(BaseModel):
    task: str
    status: str = "pending"

# 2. CREATE: Add a new task with automatic current date
@app.post("/tasks")
def create_task(new_task: TaskCreate):
    task_dict = create_task_record(new_task.task, str(date.today()), new_task.status)
    return {"message": "Task created", "task": task_dict}


# 3. READ: Show all tasks
@app.get("/tasks")
def show_tasks():
    return {"tasks": get_tasks()}

# 4. UPDATE: Change status based on ID
@app.put("/tasks/{task_id}")
def update_status(task_id: int, status: str = "completed"):
    task = update_task_status(task_id, status)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": f"Task {task_id} updated", "task": task}

# 5. DELETE: Remove task based on ID
@app.delete("/tasks/{task_id}")
def delete_task(task_id: int):
    task = delete_task_record(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": f"Task {task_id} deleted", "task": task}

