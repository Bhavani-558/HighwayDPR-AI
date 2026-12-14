from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class AuditEventRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    project_id: UUID | None
    action: str
    actor: str | None
    entity_type: str
    entity_id: str
    timestamp: datetime
    details: dict[str, Any]
