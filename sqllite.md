# Step-by-Step: Add Configured SQLite to the Todo FastAPI App

This guide separates the SQLite setup into:

- `config.py` - database configuration
- `database.py` - SQLite connection and SQL commands
- `main.py` - FastAPI routes

SQLite is included with Python, so no additional database package is required.

## 1. Create the configuration file

Create `src/todo_app_fastapi/config.py`:

```python
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATABASE_FILE = PROJECT_ROOT / "todo.db"
```

This always stores `todo.db` at the project root, even if the server is started from another working directory.

## 2. Create the separate SQLite file

Create `src/todo_app_fastapi/database.py`.

Add imports and the connection configuration:

```python
import sqlite3
from contextlib import contextmanager

try:
    from .config import DATABASE_FILE
except ImportError:
    from config import DATABASE_FILE


def get_connection():
    connection = sqlite3.connect(DATABASE_FILE)
    connection.row_factory = sqlite3.Row
    return connection
```

Keep the connection and SQL commands in this file instead of adding them directly to `main.py`.

## Commit and rollback

Add explicit commit and rollback functions:

```python
def commit(connection):
    connection.commit()


def rollback(connection):
    connection.rollback()
```

Then use a transaction context manager for every operation that changes data:

```python
from contextlib import contextmanager


@contextmanager
def transaction():
    connection = get_connection()

    try:
        yield connection
        commit(connection)
    except Exception:
        rollback(connection)
        raise
    finally:
        connection.close()
```

`commit()` saves the transaction. `rollback()` removes all changes in the transaction if an SQL or Python error occurs.

## 3. Add the table setup command

Add this to `database.py`:

```python
def create_tasks_table():
    with transaction() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                task TEXT NOT NULL,
                date TEXT NOT NULL,
                status TEXT NOT NULL
            )
            """
        )
```

## 4. Add the create command

```python
def create_task(task: str, task_date: str, status: str):
    with transaction() as connection:
        cursor = connection.execute(
            "INSERT INTO tasks (task, date, status) VALUES (?, ?, ?)",
            (task, task_date, status),
        )
        task_id = cursor.lastrowid
        row = connection.execute(
            "SELECT id, task, date, status FROM tasks WHERE id = ?",
            (task_id,),
        ).fetchone()

    return dict(row)
```

Use `?` placeholders to pass values safely.

## 5. Add the read command

```python
def get_tasks():
    with transaction() as connection:
        rows = connection.execute(
            "SELECT id, task, date, status FROM tasks"
        ).fetchall()

    return [dict(row) for row in rows]
```

## 6. Add the update command

```python
def update_task_status(task_id: int, status: str):
    with transaction() as connection:
        result = connection.execute(
            "UPDATE tasks SET status = ? WHERE id = ?",
            (status, task_id),
        )

        if result.rowcount == 0:
            return None

        row = connection.execute(
            "SELECT id, task, date, status FROM tasks WHERE id = ?",
            (task_id,),
        ).fetchone()

    return dict(row)
```

## 7. Add the delete command

```python
def delete_task(task_id: int):
    with transaction() as connection:
        row = connection.execute(
            "SELECT id, task, date, status FROM tasks WHERE id = ?",
            (task_id,),
        ).fetchone()

        if row is None:
            return None

        connection.execute("DELETE FROM tasks WHERE id = ?", (task_id,))

    return dict(row)
```

## 8. Import database functions in `main.py`

Add these imports:

```python
from .database import (
    create_task as create_task_record,
    create_tasks_table,
    delete_task as delete_task_record,
    get_tasks,
    update_task_status,
)
```

Create the table when the app starts:

```python
app = FastAPI()
create_tasks_table()
```

The aliases avoid conflicts between FastAPI route functions and database functions.

## 9. Connect each route to SQLite

Create a task:

```python
@app.post("/tasks")
def create_task(new_task: TaskCreate):
    task = create_task_record(
        new_task.task,
        str(date.today()),
        new_task.status,
    )
    return {"message": "Task created", "task": task}
```

Get all tasks:

```python
@app.get("/tasks")
def show_tasks():
    return {"tasks": get_tasks()}
```

Update a task:

```python
@app.put("/tasks/{task_id}")
def update_status(task_id: int, status: str = "completed"):
    task = update_task_status(task_id, status)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": f"Task {task_id} updated", "task": task}
```

Delete a task:

```python
@app.delete("/tasks/{task_id}")
def delete_task(task_id: int):
    task = delete_task_record(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": f"Task {task_id} deleted", "task": task}
```

## 10. Ignore the SQLite database file

Add this to `.gitignore`:

```text
*.db
```

## 11. Start the app

Open a terminal in the project root and run:

```powershell
uv run --no-sync uvicorn todo_app_fastapi.main:app --app-dir src --reload
```

Open:

```text
http://127.0.0.1:8000/docs
```

## 12. Test persistence

1. Use `POST /tasks` to add a task.
2. Use `GET /tasks` to view tasks.
3. Use `PUT /tasks/{task_id}` to change its status.
4. Use `DELETE /tasks/{task_id}` to remove it.
5. Restart the app and use `GET /tasks` again.

The records remain in `todo.db` after restarting.

## 13. Final structure

```text
todo_app_fastapi/
|-- .gitignore
|-- sqllite.md
|-- todo.db
|-- src/
|   `-- todo_app_fastapi/
|       |-- config.py
|       |-- database.py
|       |-- main.py
|       `-- __init__.py
|-- pyproject.toml
`-- README.md
```
