import os

import requests
import streamlit as st

st.set_page_config(page_title="Todo app", page_icon=":material/checklist:")
st.title("Todo app")
st.write("Create and manage tasks stored by the FastAPI backend.")

with st.sidebar:
    api_url = st.text_input(
        "FastAPI base URL",
        value=os.getenv("TODO_API_URL", "http://127.0.0.1:8000"),
    ).strip().rstrip("/")

if not api_url:
    st.error("Enter the URL where the FastAPI backend is running.")
    st.stop()


def api_request(method: str, endpoint: str, **kwargs):
    try:
        response = requests.request(
            method,
            f"{api_url}{endpoint}",
            timeout=10,
            **kwargs,
        )
        response.raise_for_status()
        return response.json() if response.content else {}
    except requests.exceptions.RequestException as error:
        detail = (
            error.response.text
            if error.response is not None and error.response.text
            else str(error)
        )
        st.error(f"FastAPI request failed: {detail}")
        return None


with st.form("create_task_form"):
    task_text = st.text_input("Task")
    task_status = st.selectbox(
        "Initial status",
        options=["pending", "in progress", "completed"],
    )
    create_submitted = st.form_submit_button("Add task", type="primary")

if create_submitted:
    if not task_text.strip():
        st.warning("Enter a task before adding it.")
    else:
        result = api_request(
            "POST",
            "/tasks",
            json={"task": task_text.strip(), "status": task_status},
        )
        if result is not None:
            st.success("Task added.")
            st.rerun()

st.subheader("Your tasks")

tasks_result = api_request("GET", "/tasks")
if tasks_result is None:
    st.stop()

tasks = tasks_result.get("tasks", [])
if not tasks:
    st.info("No tasks yet. Add one above to get started.")
else:
    for task in tasks:
        with st.container(border=True):
            task_columns = st.columns([4, 3, 2, 1, 1], vertical_alignment="center")
            with task_columns[0]:
                task_name = st.text_input(
                    "Task name",
                    value=task["task"],
                    key=f"task_{task['id']}",
                )
                st.caption(f"Created: {task['date']}")

            status_options = ["pending", "in progress", "completed"]
            if task["status"] not in status_options:
                status_options.append(task["status"])

            with task_columns[1]:
                selected_status = st.selectbox(
                    "Status",
                    options=status_options,
                    index=status_options.index(task["status"]),
                    key=f"status_{task['id']}",
                )

            with task_columns[2]:
                if st.button("Update", key=f"update_{task['id']}"):
                    if not task_name.strip():
                        st.warning("Task name cannot be empty.")
                    else:
                        result = api_request(
                            "PUT",
                            f"/tasks/{task['id']}",
                            json={
                                "task": task_name.strip(),
                                "status": selected_status,
                            },
                        )
                        if result is not None:
                            st.success(f"Task {task['id']} updated.")
                            st.rerun()

            with task_columns[3]:
                if st.button("Delete", key=f"delete_{task['id']}"):
                    result = api_request("DELETE", f"/tasks/{task['id']}")
                    if result is not None:
                        st.success(f"Task {task['id']} deleted.")
                        st.rerun()
