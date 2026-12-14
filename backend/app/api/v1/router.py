from fastapi import APIRouter

from app.api.v1.documents import router as documents_router
from app.api.v1.findings import router as findings_router
from app.api.v1.health import router as health_router
from app.api.v1.history import router as history_router
from app.api.v1.projects import router as projects_router

api_router = APIRouter()
api_router.include_router(health_router)
api_router.include_router(projects_router)
api_router.include_router(documents_router)
api_router.include_router(findings_router)
api_router.include_router(history_router)
