from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class DocumentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    project_id: UUID
    filename: str
    category: str
    file_type: str
    file_size: int
    storage_key: str
    version: int
    processing_status: Literal["pending", "processing", "completed", "failed", "manual_review_required"]
    uploaded_at: datetime
