import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy.engine import URL, make_url

BACKEND_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BACKEND_DIR / ".env")


def _database_url() -> URL:
    configured_url = os.getenv("DATABASE_URL")
    if configured_url:
        return make_url(configured_url)
    return URL.create(
        "sqlite+pysqlite",
        database=str(BACKEND_DIR / "local.db"),
    )


def _cors_origins() -> tuple[str, ...]:
    configured_origins = os.getenv("CORS_ORIGINS")
    if configured_origins is None:
        return ("http://localhost:3000",)
    return tuple(
        origin.strip().rstrip("/")
        for origin in configured_origins.split(",")
        if origin.strip()
    )


@dataclass(frozen=True)
class Settings:
    database_url: URL
    cors_origins: tuple[str, ...]


settings = Settings(
    database_url=_database_url(),
    cors_origins=_cors_origins(),
)
