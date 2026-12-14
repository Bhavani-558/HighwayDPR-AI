from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class FindingRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    project_id: UUID
    title: str
    description: str
    severity: Literal["critical", "major", "minor", "advisory"]
    status: Literal["open", "under_review", "confirmed", "rejected", "resolved"]
    created_at: datetime
    updated_at: datetime
