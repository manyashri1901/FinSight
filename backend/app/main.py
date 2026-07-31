"""
FinSight API — application entry point.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Import models BEFORE anything touches the metadata,
# so SQLAlchemy knows about every table.
from app.models import user_model, transaction_model  # noqa: F401

from app.routes import auth_route
from app.routes import transaction_route
from app.routes import analytics_route


app = FastAPI(
    title="FinSight API",
    version="1.0.0",
)


# ============================================================
# CORS — lets your Next.js frontend call the API
# ============================================================

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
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