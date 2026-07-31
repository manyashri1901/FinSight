"""
FinSight Analytics Engine

Handles:
- Income/expense summary
- Category analysis
- Monthly cash flow
- Highest spending detection
- Savings calculation
- Financial health score

Used by:
- Dashboard APIs
- Analytics APIs
- AI insight engine (future)
"""


from collections import defaultdict
from decimal import Decimal



# ==========================================================
# Main Financial Summary
# ==========================================================

def calculate_summary(transactions):

    """
    Analyze user transactions.

    Input:
        List of Transaction database objects

    Output:
        Financial intelligence report
    """



    # -----------------------------
    # Base calculations
    # -----------------------------

    total_income = Decimal("0")
    total_expense = Decimal("0")


    category_distribution = defaultdict(
        lambda: Decimal("0")
    )


    monthly_summary = defaultdict(
        lambda: {
            "income": Decimal("0"),
            "expense": Decimal("0")
        }
    )


    highest_expense = None



    # -----------------------------
    # Process transactions
    # -----------------------------

    for transaction in transactions:


        amount = Decimal(
            str(transaction.amount)
        )


        transaction_type = (
            transaction.type.lower()
        )



        # -------------------------
        # Income
        # -------------------------

        if transaction_type == "income":

            total_income += amount



        # -------------------------
        # Expense
        # -------------------------

        elif transaction_type == "expense":


            total_expense += amount



            category_distribution[
                transaction.category
            ] += amount



            # Biggest expense

            if (
                highest_expense is None
                or amount >
                highest_expense["amount"]
            ):

                highest_expense = {

                    "title":
                        transaction.title,

                    "amount":
                        amount,

                    "category":
                        transaction.category,

                    "date":
                        transaction.date
                }




        # -------------------------
        # Monthly tracking
        # -------------------------

        month = (
            transaction.date.strftime("%Y-%m")
        )


        if transaction_type == "income":

            monthly_summary[month]["income"] += amount


        else:

            monthly_summary[month]["expense"] += amount





    # ======================================================
    # Derived Financial Metrics
    # ======================================================


    balance = (
        total_income -
        total_expense
    )



    # Savings percentage

    if total_income > 0:

        savings_rate = (
            balance /
            total_income
        ) * 100

    else:

        savings_rate = Decimal("0")





    # ======================================================
    # Financial Health Score
    # ======================================================

    health_score = calculate_health_score(
        savings_rate,
        total_income,
        total_expense
    )





    # ======================================================
    # Final Response
    # ======================================================


    return {


        "total_income":
            float(total_income),


        "total_expense":
            float(total_expense),


        "balance":
            float(balance),



        "savings_rate":
            round(
                float(savings_rate),
                2
            ),



        "financial_health_score":
            health_score,



        "transaction_count":
            len(transactions),



        "category_distribution":
            {
                key: float(value)
                for key,value
                in category_distribution.items()
            },



        "monthly_summary":
            {
                month:
                {
                    "income":
                        float(data["income"]),

                    "expense":
                        float(data["expense"])
                }

                for month,data
                in monthly_summary.items()
            },



        "highest_expense":
            highest_expense
    }





# ==========================================================
# Financial Health Score
# ==========================================================


def calculate_health_score(
        savings_rate,
        income,
        expense
):

    """
    Calculates financial health.

    Score:
    0 - 100
    """



    score = 50



    # Good savings

    if savings_rate >= 30:

        score += 30


    elif savings_rate >= 10:

        score += 15


    else:

        score -= 10




    # Expense control

    if income > 0:


        ratio = (
            expense /
            income
        )


        if ratio < Decimal("0.7"):

            score += 20


        elif ratio > Decimal("1"):

            score -= 20




    return max(
        0,
        min(score,100)
    )