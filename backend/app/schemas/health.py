from typing import Literal

from pydantic import BaseModel


class HealthRead(BaseModel):
    backend: Literal["healthy"]
    database: Literal["connected", "disconnected"]
