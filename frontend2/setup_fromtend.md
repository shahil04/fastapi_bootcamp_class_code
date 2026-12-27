# Set Up the Next.js Todo Frontend

This app lives in `frontend2` and uses the existing FastAPI API for task storage. A Next.js route-handler proxy sends requests to FastAPI, so browser-side CORS configuration is not needed.

## Requirements

- Node.js 20.9 or newer
- npm
- The FastAPI todo app in this repository

## 1. Install Next.js dependencies

Open a terminal in the project root and run:

```powershell
cd frontend2
npm install
```

## 2. Configure the API address (optional)

By default, the Next.js server forwards requests to:

```text
http://127.0.0.1:8000
```

To use another FastAPI address, create `frontend2/.env.local`:

```text
TODO_API_URL=http://127.0.0.1:8000
```

Restart the Next.js dev server after changing this setting.

## 3. Start the FastAPI backend

Open a terminal in the repository root and run:

```powershell
uv run --no-sync uvicorn todo_app_fastapi.main:app --app-dir src --reload
```

Keep this terminal open. FastAPI's interactive API documentation is at:

```text
http://127.0.0.1:8000/docs
```

The current update endpoint accepts both the task name and status as JSON:

```json
{
  "task": "Read a chapter",
  "status": "completed"
}
```

If the backend was already running before these API changes, stop it with `Ctrl+C` and restart it.

## 4. Start Next.js

In another terminal, run:

```powershell
cd frontend2
npm run dev
```

Open the URL printed by Next.js, usually:

```text
http://localhost:3000
```

## 5. Use the frontend

- Add a task and choose its initial status.
- Edit a task name or status and select **Save**.
- Use the circle beside a task to complete or reopen it.
- Filter the list by all tasks, tasks to do, or completed tasks.
- Select **Delete** to remove a task.

The browser talks to the Next.js API routes. Those routes proxy requests to FastAPI, which stores the tasks in the app's SQLite database.

## 6. Build for production

From the `frontend2` folder:

```powershell
npm run build
npm run start
```

Configure `TODO_API_URL` in the environment where the Next.js server runs if FastAPI is not at the default address.
