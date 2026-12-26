# FastAPI installation error

## Cause

Running `uv add "fastapi[standard]"` made `uv` try to build the local project. The project uses `uv_build`, which expects a package at `src\todo_app_fastapi\__init__.py`. The current source layout has `src\main.py` instead, so that package build failed.

## Resolution

FastAPI was added and installed without building the local project:

```powershell
uv add "fastapi[standard]" --no-sync
uv sync --no-install-project
```

This kept the existing source layout unchanged. `pyproject.toml` and `uv.lock` now track the dependency, and FastAPI was verified in the project environment as version `0.168.3`.

This resolves dependency installation only; it does not change the project's packaging configuration or create the missing `src\todo_app_fastapi` package.
