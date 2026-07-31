"""
Analytics routes — chart-ready aggregations, scoped to the current user.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user_model import User
from app.schemas.analytics_schema import CategoryBreakdownItem, MonthlySummaryItem
from app.services import analytics_service
from app.utils.dependencies import get_current_user


router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/monthly-summary", response_model=list[MonthlySummaryItem])
def monthly_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return analytics_service.get_monthly_summary(db, current_user.id)


@router.get("/category-breakdown", response_model=list[CategoryBreakdownItem])
def category_breakdown(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return analytics_service.get_category_breakdown(db, current_user.id)
