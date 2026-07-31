"""
Database Configuration

Creates:
- SQLAlchemy engine
- Database session
- Base model class
- Dependency for DB access
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from app.config import settings



# ==========================================================
# Database Engine
# ==========================================================

engine = create_engine(
    settings.DATABASE_URL,

    # Disable SQLAlchemy connection checks for PostgreSQL
    pool_pre_ping=True
)



# ==========================================================
# Database Session
# ==========================================================

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)



# ==========================================================
# Base Model
# All models inherit from this
# ==========================================================

class Base(DeclarativeBase):
    pass



# ==========================================================
# Database Dependency
# Used inside FastAPI routes
# ==========================================================

def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()