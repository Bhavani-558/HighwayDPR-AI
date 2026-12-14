# Projects browser smoke test

This Playwright test uses Chromium to exercise the Projects UI and its real FastAPI requests. It does not mock API endpoints. It creates a uniquely named project and deletes only that project.

## Prerequisites

- Node.js and pnpm installed, with frontend dependencies installed using `pnpm install`.
- The backend virtual environment and requirements installed.
- Chromium installed for Playwright with `pnpm exec playwright install chromium`.
- Use a temporary, non-production SQLite database for the backend. Do not point this smoke test at production or a database containing projects that must not be changed.

## Start the isolated backend

In a PowerShell terminal:

```powershell
Set-Location 'D:\DPR_Sentinel_AI\backend'
$e2eDb = Join-Path $env:TEMP 'highwaydpr-projects-e2e.sqlite3'
$env:DATABASE_URL = "sqlite+pysqlite:///$($e2eDb.Replace('\', '/'))"
$env:CORS_ORIGINS = 'http://localhost:3000'
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Keep the backend running. These commands create or use only the named temporary SQLite database.

## Start the frontend

In a second PowerShell terminal:

```powershell
Set-Location 'D:\DPR_Sentinel_AI'
$env:NEXT_PUBLIC_PLATFORM_API_URL = 'http://localhost:8000/api/v1'
pnpm dev -- --hostname 127.0.0.1 --port 3000
```

Keep the frontend running.

## Run the test

In a third PowerShell terminal:

```powershell
Set-Location 'D:\DPR_Sentinel_AI'
pnpm exec playwright install chromium
pnpm run test:e2e
```
