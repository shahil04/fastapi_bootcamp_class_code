1. create a project folder and open in vs code
2. create a virtual environment using uv
    -- install uv if not install 
        -- powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
    * run on CMD --> uv venv --python 3.12
    * Activate--> .venv\Scripts\activate

3.initialize the project using uv init
    CMD-- uv init
 install requiremnts -->CMD  
 -- uv add "fastapi[standard]"
 -- uv add "fastapi[standard]" --no-sync
 -- or
 -- uv add -r requirements.txt

4. create main.py in src and add some fastapi code

-- run fastapi
-- From the project root: CMD
uv run --no-sync uvicorn todo_app_fastapi.main:app --app-dir src --host 127.0.0.1 --port 8000
uv run --no-sync uvicorn todo_app_fastapi.main:app --app-dir src --reload

or 
==> uvicorn todo_app_fastapi.main:app 

https://www.geeksforgeeks.org/python/fastapi-uvicorn/



- NEXT CLASS
- database sqllite -->(postgres ,supabase)
- frontend (streamlit ,reactjs)
    - uv add streamlit
- live --> docker , GCP()
- github -->github actions(CICD devops)

create a folder frontend and add a streamlit code with connect the  fastapi backend and also add steps_frontend.md to step to add frontend