"""
Minimal in-process rate limiter (sliding window, per key).

Not distributed: state lives in this process's memory, so it resets on
restart and isn't shared across multiple workers/replicas. That's fine
for a single instance; swap for a Redis-backed limiter before scaling
to more than one process.
"""

import threading
import time
from typing import NamedTuple

from fastapi import HTTPException, Request, status

from app.config import settings

DEFAULT_WINDOW_SECONDS = 15 * 60

# Once this many keys are tracked, expired ones are swept out
MAX_TRACKED_KEYS = 10_000


class Limit(NamedTuple):
    key: str
    max_attempts: int
    window_seconds: int = DEFAULT_WINDOW_SECONDS


_attempts: dict[str, list[float]] = {}
_lock = threading.Lock()


def acquire(*limits: Limit) -> bool:
    """
    Record one attempt against every limit, but only if all of them still
    have room. Returns False (and records nothing) when any limit is full.
    """
    now = time.time()

    with _lock:
        if len(_attempts) > MAX_TRACKED_KEYS:
            _sweep(now)

        recent_by_key = {}
        for limit in limits:
            recent = [
                t for t in _attempts.get(limit.key, [])
                if now - t < limit.window_seconds
            ]
            _attempts[limit.key] = recent
            if len(recent) >= limit.max_attempts:
                return False
            recent_by_key[limit.key] = recent

        for recent in recent_by_key.values():
            recent.append(now)

        return True


def refund(*limits: Limit) -> None:
    """Give back one attempt, e.g. after a successful login."""
    with _lock:
        for limit in limits:
            if _attempts.get(limit.key):
                _attempts[limit.key].pop()


def clear(key: str) -> None:
    with _lock:
        _attempts.pop(key, None)


def reset_all() -> None:
    """Used by tests."""
    with _lock:
        _attempts.clear()


def _sweep(now: float) -> None:
    # An hour is the longest window used anywhere in the app
    for key in [k for k, v in _attempts.items() if not v or now - v[-1] > 3600]:
        del _attempts[key]


def too_many_requests() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        detail="Too many attempts. Please try again later.",
        headers={"Retry-After": str(DEFAULT_WINDOW_SECONDS)},
    )


def client_ip(request: Request) -> str:
    """
    The caller's IP address.

    X-Forwarded-For can be forged by the caller, so only the entries added by
    our own trusted proxies count: with N trusted hops, take the Nth entry
    from the right.
    """
    hops = settings.TRUSTED_PROXY_HOPS
    if hops > 0:
        forwarded = [
            part.strip()
            for part in request.headers.get("x-forwarded-for", "").split(",")
            if part.strip()
        ]
        if len(forwarded) >= hops:
            return forwarded[-hops]

    return request.client.host if request.client else "unknown"
