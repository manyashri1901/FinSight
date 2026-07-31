"""
Password Utility

Handles:
- Password hashing
- Password verification

Uses bcrypt through passlib.
"""


from passlib.context import CryptContext



# ----------------------------------
# Password hashing configuration
# ----------------------------------

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)



# ----------------------------------
# Hash Password
# ----------------------------------

def hash_password(
    password: str
) -> str:
    """
    Convert plain password into
    secure bcrypt hash.
    """

    return pwd_context.hash(
        password
    )




# ----------------------------------
# Verify Password
# ----------------------------------

def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:
    """
    Compare user entered password
    with stored hash.

    Returns:
        True  -> valid password
        False -> invalid password
    """

    return pwd_context.verify(
        plain_password,
        hashed_password
    )