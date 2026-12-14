from sqlalchemy import text
from sqlalchemy.engine import URL

from app.db.session import create_database_engine


def test_database_connection(tmp_path):
    engine = create_database_engine(
        URL.create("sqlite+pysqlite", database=str(tmp_path / "connection-test.db"))
    )
    try:
        with engine.connect() as connection:
            assert connection.execute(text("SELECT 1")).scalar_one() == 1
    finally:
        engine.dispose()
