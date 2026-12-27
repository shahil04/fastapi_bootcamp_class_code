"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

type Task = {
  id: number;
  task: string;
  date: string;
  status: string;
};

type TaskFilter = "all" | "open" | "completed";

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    cache: "no-store",
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detail =
      typeof payload.detail === "string"
        ? payload.detail
        : `Request failed with status ${response.status}.`;
    throw new Error(detail);
  }

  return payload as T;
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState("");
  const [newStatus, setNewStatus] = useState("pending");
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyTaskId, setBusyTaskId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchTasks = useCallback(
    () => requestJson<{ tasks: Task[] }>("/api/tasks"),
    [],
  );

  const loadTasks = useCallback(async () => {
    try {
      setError("");
      const result = await fetchTasks();
      setTasks(result.tasks);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load tasks.",
      );
    } finally {
      setLoading(false);
    }
  }, [fetchTasks]);

  useEffect(() => {
    let active = true;

    void fetchTasks()
      .then((result) => {
        if (active) {
          setTasks(result.tasks);
          setError("");
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load tasks.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [fetchTasks]);

  const completedCount = tasks.filter(
    (task) => task.status === "completed",
  ).length;
  const openCount = tasks.length - completedCount;
  const completionPercent = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;
  const visibleTasks = useMemo(
    () =>
      tasks.filter((task) => {
        if (filter === "open") return task.status !== "completed";
        if (filter === "completed") return task.status === "completed";
        return true;
      }),
    [filter, tasks],
  );

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const taskName = newTask.trim();
    if (!taskName) {
      setError("Add a task name before saving.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");
    try {
      await requestJson("/api/tasks", {
        method: "POST",
        body: JSON.stringify({ task: taskName, status: newStatus }),
      });
      setNewTask("");
      setNotice("Your task has been added.");
      await loadTasks();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not add the task.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdate(task: Task) {
    setBusyTaskId(task.id);
    setError("");
    setNotice("");
    try {
      await requestJson(`/api/tasks/${task.id}`, {
        method: "PUT",
        body: JSON.stringify({ task: task.task.trim(), status: task.status }),
      });
      setNotice("Task changes saved.");
      await loadTasks();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not update the task.",
      );
    } finally {
      setBusyTaskId(null);
    }
  }

  async function handleDelete(taskId: number) {
    setBusyTaskId(taskId);
    setError("");
    setNotice("");
    try {
      await requestJson(`/api/tasks/${taskId}`, { method: "DELETE" });
      setTasks((currentTasks) =>
        currentTasks.filter((task) => task.id !== taskId),
      );
      setNotice("Task deleted.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not delete the task.",
      );
    } finally {
      setBusyTaskId(null);
    }
  }

  function updateTask(taskId: number, changes: Partial<Task>) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId ? { ...task, ...changes } : task,
      ),
    );
  }

  return (
    <main className="page-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <div className="app-frame">
        <header className="topbar">
          <Link className="brand" href="/" aria-label="Daymark home">
            <span className="brand-mark" aria-hidden="true">
              d
            </span>
            <span>daymark</span>
          </Link>
          <span className="topbar-note">A little progress, every day.</span>
        </header>

        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">YOUR PERSONAL SPACE</p>
            <h1>
              Make room for
              <br />
              <span>what matters.</span>
            </h1>
            <p className="hero-description">
              A calmer way to keep track of today&apos;s priorities.
            </p>
          </div>
          <div className="progress-card" aria-label="Task progress">
            <div
              className="progress-ring"
              style={{
                background: `conic-gradient(var(--green) ${completionPercent * 3.6}deg, #dfe8df 0deg)`,
              }}
            >
              <span>{completionPercent}%</span>
            </div>
            <div>
              <p className="progress-title">Daily progress</p>
              <p className="progress-subtitle">
                {completedCount} of {tasks.length} tasks complete
              </p>
            </div>
          </div>
        </section>

        <section className="stats-row" aria-label="Task summary">
          <div className="stat-card">
            <span className="stat-label">All tasks</span>
            <strong>{tasks.length.toString().padStart(2, "0")}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Still to do</span>
            <strong>{openCount.toString().padStart(2, "0")}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Completed</span>
            <strong>{completedCount.toString().padStart(2, "0")}</strong>
          </div>
        </section>

        <section className="task-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">THE PLAN</p>
              <h2>Your tasks</h2>
            </div>
            <div className="filter-tabs" aria-label="Filter tasks">
              {(["all", "open", "completed"] as const).map((filterOption) => (
                <button
                  className={filter === filterOption ? "filter-tab active" : "filter-tab"}
                  key={filterOption}
                  onClick={() => setFilter(filterOption)}
                  type="button"
                >
                  {filterOption === "open"
                    ? "To do"
                    : filterOption[0].toUpperCase() + filterOption.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <form className="new-task-form" onSubmit={handleCreate}>
            <label className="sr-only" htmlFor="new-task">
              New task
            </label>
            <span className="input-plus" aria-hidden="true">
              +
            </span>
            <input
              id="new-task"
              maxLength={200}
              onChange={(event) => setNewTask(event.target.value)}
              placeholder="What would you like to get done?"
              value={newTask}
            />
            <label className="sr-only" htmlFor="new-status">
              Initial task status
            </label>
            <select
              id="new-status"
              onChange={(event) => setNewStatus(event.target.value)}
              value={newStatus}
            >
              <option value="pending">To do</option>
              <option value="in progress">In progress</option>
              <option value="completed">Completed</option>
            </select>
            <button className="add-button" disabled={saving} type="submit">
              {saving ? "Adding..." : "Add task"}
            </button>
          </form>

          {error && (
            <div className="alert error-alert" role="alert">
              <span>{error}</span>
              <button onClick={() => void loadTasks()} type="button">
                Retry
              </button>
            </div>
          )}
          {notice && (
            <p className="alert success-alert" role="status">
              {notice}
            </p>
          )}

          <div className="task-list">
            {loading ? (
              <div className="empty-state">
                <span className="loading-dot" />
                <p>Gathering your tasks...</p>
              </div>
            ) : visibleTasks.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon" aria-hidden="true">
                  {filter === "completed" ? "✓" : "✳"}
                </span>
                <h3>
                  {tasks.length === 0
                    ? "A fresh start."
                    : "Nothing here just yet."}
                </h3>
                <p>
                  {tasks.length === 0
                    ? "Add your first task and make today count."
                    : "Try another filter or add a new task above."}
                </p>
              </div>
            ) : (
              visibleTasks.map((task) => {
                const isCompleted = task.status === "completed";
                const isBusy = busyTaskId === task.id;
                const statusOptions = ["pending", "in progress", "completed"];
                if (!statusOptions.includes(task.status)) {
                  statusOptions.push(task.status);
                }

                return (
                  <article
                    className={isCompleted ? "task-row task-completed" : "task-row"}
                    key={task.id}
                  >
                    <button
                      aria-label={
                        isCompleted
                          ? `Reopen ${task.task}`
                          : `Complete ${task.task}`
                      }
                      className={
                        isCompleted ? "completion-toggle checked" : "completion-toggle"
                      }
                      disabled={isBusy}
                      onClick={() =>
                        updateTask(task.id, {
                          status: isCompleted ? "pending" : "completed",
                        })
                      }
                      type="button"
                    >
                      {isCompleted ? "✓" : ""}
                    </button>

                    <div className="task-content">
                      <label className="sr-only" htmlFor={`task-${task.id}`}>
                        Task name
                      </label>
                      <input
                        className="task-name-input"
                        id={`task-${task.id}`}
                        maxLength={200}
                        onChange={(event) =>
                          updateTask(task.id, { task: event.target.value })
                        }
                        value={task.task}
                      />
                      <span className="task-date">Added {task.date}</span>
                    </div>

                    <label className="sr-only" htmlFor={`status-${task.id}`}>
                      Task status
                    </label>
                    <select
                      className="status-select"
                      id={`status-${task.id}`}
                      onChange={(event) =>
                        updateTask(task.id, { status: event.target.value })
                      }
                      value={task.status}
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status === "pending"
                            ? "To do"
                            : status[0].toUpperCase() + status.slice(1)}
                        </option>
                      ))}
                    </select>

                    <div className="task-actions">
                      <button
                        className="save-button"
                        disabled={isBusy || !task.task.trim()}
                        onClick={() => void handleUpdate(task)}
                        type="button"
                      >
                        {isBusy ? "Saving..." : "Save"}
                      </button>
                      <button
                        aria-label={`Delete ${task.task}`}
                        className="delete-button"
                        disabled={isBusy}
                        onClick={() => void handleDelete(task.id)}
                        type="button"
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          <footer className="panel-footer">
            <span>{openCount} tasks left to focus on</span>
            <button className="refresh-button" onClick={() => void loadTasks()} type="button">
              Refresh list
            </button>
          </footer>
        </section>

        <footer className="page-footer">
          Built for steady progress <span aria-hidden="true">·</span> Your tasks are saved locally
        </footer>
      </div>
    </main>
  );
}
