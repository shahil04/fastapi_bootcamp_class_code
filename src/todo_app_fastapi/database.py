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


def commit(connection):
    connection.commit()


def rollback(connection):
    connection.rollback()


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


def get_tasks():
    with transaction() as connection:
        rows = connection.execute(
            "SELECT id, task, date, status FROM tasks"
        ).fetchall()

    return [dict(row) for row in rows]


def update_task_status(task_id: int, task: str, status: str):
    with transaction() as connection:
        result = connection.execute(
            "UPDATE tasks SET task = ?, status = ? WHERE id = ?",
            (task, status, task_id),
        )

        if result.rowcount == 0:
            return None

        row = connection.execute(
            "SELECT id, task, date, status FROM tasks WHERE id = ?",
            (task_id,),
        ).fetchone()

    return dict(row)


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

if __name__ == "__main__":
    create_tasks_table()

# run in cmd 
# python src\todo_app_fastapi\database.py