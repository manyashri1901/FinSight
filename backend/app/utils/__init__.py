"""
Utils Package

Contains reusable helper functions:

- Password security
- JWT authentication
- Financial analytics
"""


# Password utilities
from .password import (
    hash_password,
    verify_password
)



# JWT utilities
from .jwt_handler import (
    create_access_token,
    verify_access_token
)



# Analytics utilities
from .analytics import (
    calculate_summary
)



# Public exports
__all__ = [

    # password
    "hash_password",
    "verify_password",


    # jwt
    "create_access_token",
    "verify_access_token",


    # analytics
    "calculate_summary"

]