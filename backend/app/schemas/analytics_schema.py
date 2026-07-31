"""
Analytics Schemas

Chart-ready response shapes for dashboard analytics endpoints.
"""

from pydantic import BaseModel


class MonthlySummaryItem(BaseModel):

    month: str  # "YYYY-MM"

    income: float

    expense: float

    net: float

    cumulative_balance: float


class CategoryBreakdownItem(BaseModel):

    category: str

    amount: float
