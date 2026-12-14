from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.audit_event import AuditEvent
from app.schemas.audit_event import AuditEventRead
from app.services.projects import get_project_or_404

router = APIRouter(tags=["history"])


@router.get("/projects/{project_id}/history", response_model=list[AuditEventRead])
def list_project_history(project_id: UUID, db: Session = Depends(get_db)):
    get_project_or_404(db, project_id)
    statement = (
        select(AuditEvent)
        .where(AuditEvent.project_id == project_id)
        .order_by(AuditEvent.timestamp.desc())
    )
    return list(db.scalars(statement).all())
