from fastapi import FastAPI ,HTTPException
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


# 3. READ: Show all tasks
@app.get("/tasks")
def show_tasks():
    return {"tasks": todo_list}


from fastapi import  HTTPException

# 4. UPDATE: Change status based on ID
@app.put("/tasks/{task_id}")
def update_status(task_id: int, status: str = "completed"):
    for item in todo_list:
        if item["id"] == task_id:
            item["status"] = status
            # item["task"] = t
            return {"message": f"Task {task_id} updated", "task": item}
    raise HTTPException(status_code=404, detail="Task not found")

# 5. DELETE: Remove task based on ID
@app.delete("/tasks/{task_id}")
def delete_task(task_id: int):
    for index, item in enumerate(todo_list):
        if item["id"] == task_id:
            deleted = todo_list.pop(index)
            return {"message": f"Task {task_id} deleted", "task": deleted}
    raise HTTPException(status_code=404, detail="Task not found")

# NEXT CLASS
# database sqllite -->(postgres ,supabase)
# frontend (streamlit ,reactjs)
# live --> docker , GCP()
# github -->github actions(CICD devops)

