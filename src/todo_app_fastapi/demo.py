print(type({1:"A"}))
from pydantic import BaseModel
class TaskCreate(BaseModel):
    task: str
    date: str = "today"
    status: str = "pending"

t= TaskCreate(task="api",date="dasd",status="p")
print(type(t))
