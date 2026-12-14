from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ProjectBase(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    project_name: str = Field(min_length=1, max_length=255)
    highway_number: str | None = Field(default=None, max_length=64)
    state: str | None = Field(default=None, max_length=128)
    district: str | None = Field(default=None, max_length=128)
    section: str | None = Field(default=None, max_length=255)
    start_chainage: str | None = Field(default=None, max_length=64)
    end_chainage: str | None = Field(default=None, max_length=64)
    project_length_km: Decimal | None = Field(default=None, ge=0, max_digits=12, decimal_places=3)
    estimated_cost_crore: Decimal | None = Field(default=None, ge=0, max_digits=14, decimal_places=2)
    consultant: str | None = Field(default=None, max_length=255)
    description: str | None = Field(default=None, max_length=2000)


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(ProjectBase):
    """PUT replaces the project fields; omitted optional fields are cleared."""


class ProjectRead(ProjectBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime
    updated_at: datetime
