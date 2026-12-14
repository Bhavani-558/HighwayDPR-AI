# HighwayDPR AI

## Local frontend and project API

The Projects workspace uses the FastAPI project endpoints. The frontend defaults to `http://localhost:8000/api/v1`; an override can be set in the repository-root `.env.local` file:

```dotenv
NEXT_PUBLIC_PLATFORM_API_URL=http://localhost:8000/api/v1
```

Copy `.env.local.example` to `.env.local` when the backend runs at a different URL. This is a public API base URL, not a place for secrets. Restart the Next.js development server after changing it.

Start and migrate the backend following [backend/README.md](./backend/README.md), then start the frontend from the repository root:

```powershell
pnpm dev
```

The backend's configured CORS origins must include the frontend origin. The local backend defaults to `http://localhost:3000`.

Only project listing, detail retrieval, creation, editing, and deletion are integrated in this stage. Documents, findings, verification, extraction, activity, and authentication remain demo or unimplemented functionality and are not represented as backend project records.
