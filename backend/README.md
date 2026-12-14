# HighwayDPR AI backend — Stage 1

This service establishes the FastAPI, database, migration, and project API foundation. It does not implement authentication, document upload/processing, OCR/AI extraction, or engineering verification. No sample projects, findings, or audit events are seeded.

## Requirements

- Python 3.10 or newer
- PostgreSQL for deployed environments, or SQLite for local development

## Python environment and dependencies

From the repository root:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

For macOS/Linux, activate with `source .venv/bin/activate`.

## Database and environment

Copy `.env.example` to `.env` in this directory and set `DATABASE_URL`. PostgreSQL is the intended production database. The example contains placeholder credentials only; replace them locally and never commit `.env`.

For local development without PostgreSQL, either leave `DATABASE_URL` unset (the backend uses `backend/local.db`) or set:

```dotenv
DATABASE_URL=sqlite:///./local.db
```

Database URLs are loaded from `backend/.env`. A configured PostgreSQL connection failure is reported as unhealthy; the service does not silently switch databases. `CORS_ORIGINS` is a comma-separated list and defaults to `http://localhost:3000`.

## Migrations

Run these commands from `backend/`:

```powershell
python -m alembic upgrade head
python -m alembic current
python -m alembic check
```

After changing SQLAlchemy models, create a reviewed migration with:

```powershell
python -m alembic revision --autogenerate -m "describe the schema change"
```

Review generated migrations before applying them. Do not use `Base.metadata.create_all()` to manage a deployed database.

## Start the API

Apply migrations first, then run:

```powershell
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Interactive API documentation is available at `http://127.0.0.1:8000/docs`.

## API endpoints

All routes use the `/api/v1` prefix:

- `GET /health` — reports backend and live database connection status; returns HTTP 503 when the database check fails.
- `GET /projects`
- `POST /projects`
- `GET /projects/{project_id}`
- `PUT /projects/{project_id}` — requires `project_name`; omitted optional fields are cleared.
- `DELETE /projects/{project_id}` — returns HTTP 204.
- `GET /projects/{project_id}/documents`
- `GET /projects/{project_id}/findings`
- `GET /projects/{project_id}/history`

Project-related list endpoints return an empty array when the project exists but has no records. They return 404 when the project itself does not exist. Document, finding, and history write/processing endpoints are not part of Stage 1.

## Tests and checks

Run from `backend/`:

```powershell
python -m pytest
python -c "from app.main import app; print(app.title)"
python -m alembic upgrade head
python -m alembic check
```

The API tests use isolated temporary SQLite databases and do not write to the development database.
