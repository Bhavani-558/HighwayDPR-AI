from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.finding import Finding
from app.schemas.finding import FindingRead
from app.services.projects import get_project_or_404

router = APIRouter(tags=["findings"])


@router.get("/projects/{project_id}/findings", response_model=list[FindingRead])
def list_project_findings(project_id: UUID, db: Session = Depends(get_db)):
    get_project_or_404(db, project_id)
    statement = (
        select(Finding)
        .where(Finding.project_id == project_id)
        .order_by(Finding.created_at.desc())
    )
    return list(db.scalars(statement).all())
