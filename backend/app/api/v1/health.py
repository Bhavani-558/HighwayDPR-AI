import logging

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.schemas.health import HealthRead
from app.db.session import get_db

logger = logging.getLogger(__name__)
router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthRead)
def health_check(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
    except SQLAlchemyError as error:
        logger.warning("Database health check failed: %s", type(error).__name__)
        response = HealthRead(backend="healthy", database="disconnected")
        return JSONResponse(status_code=503, content=response.model_dump())
    return HealthRead(backend="healthy", database="connected")
