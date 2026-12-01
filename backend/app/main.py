"""
FinSight API — application entry point.
"""

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware

# Import models BEFORE anything touches the metadata,
# so SQLAlchemy knows about every table.
from app.models import user_model, transaction_model  # noqa: F401

from app.routes import auth_route
from app.routes import transaction_route
from app.routes import analytics_route
from app.utils.validation_errors import validation_error_handler


app = FastAPI(
    title="FinSight API",
    version="1.0.0",
)

app.add_exception_handler(RequestValidationError, validation_error_handler)


from app.config import settings

# ============================================================
# CORS — lets your Next.js frontend call the API
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# Routers
# ============================================================

app.include_router(auth_route.router)
app.include_router(transaction_route.router)
app.include_router(analytics_route.router)


# ============================================================
# Health check
# ============================================================

@app.get("/")
def read_root():
    return {"message": "Welcome to FinSight API", "status": "ok"}