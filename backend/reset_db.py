"""One-time DB reset: drops everything, so Alembic can rebuild cleanly."""
from sqlalchemy import text
from app.database import engine

with engine.begin() as conn:
    conn.execute(text("DROP SCHEMA public CASCADE;"))
    conn.execute(text("CREATE SCHEMA public;"))
    print("Schema reset complete — database is now empty.")