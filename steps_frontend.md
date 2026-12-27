# Add a Streamlit Frontend to the Todo App

The Streamlit app in `frontend/app.py` provides a browser interface for creating, listing, updating, and deleting tasks through the existing FastAPI API.

## 1. Install the frontend dependencies

From the project root, run:

```powershell
uv add streamlit requests
```

This adds the dependencies to `pyproject.toml` and updates `uv.lock`. If maintaining `requirements.txt` too, add:

```text
fastapi[standard]
streamlit
requests
```

## 2. Create the frontend file

Create `frontend/app.py` in the project root. The app:

- Uses `http://127.0.0.1:8000` as the default FastAPI URL.
- Lets you change the backend URL in the sidebar.
- Sends task requests to the `/tasks` API.
- Displays API connection and request errors in the page.

Optionally set a different backend URL with the `TODO_API_URL` environment variable.

## 3. Start the FastAPI backend

Open a terminal in the project root and run:

```powershell
uv run --no-sync uvicorn todo_app_fastapi.main:app --app-dir src --reload
```

Keep this terminal running. Check the backend at:

```text
http://127.0.0.1:8000/docs
```

## 4. Start the Streamlit frontend

Open a second terminal in the project root and run:

```powershell
uv run --no-sync streamlit run frontend/app.py
```

Streamlit prints a local URL, usually:

```text
http://localhost:8501
```

Open that URL in your browser.

## 5. Use the app

1. Enter a task and choose its initial status.
2. Select **Add task**.
3. View tasks and their creation dates.
4. Edit a task's name or status, then select **Update** to save both fields.
5. Select **Delete** to remove a task.

The frontend calls FastAPI; FastAPI saves the tasks in the existing SQLite database.

## Project layout

```text
todo_app_fastapi/
|-- frontend/
|   `-- app.py
|-- src/
|   `-- todo_app_fastapi/
|       |-- main.py
|       |-- config.py
|       `-- database.py
|-- steps_frontend.md
|-- pyproject.toml
`-- uv.lock
```
