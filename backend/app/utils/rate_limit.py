"""
Minimal in-process rate limiter (fixed window, per key).

Not distributed — state lives in this process's memory, so it resets on
restart and isn't shared across multiple workers/replicas. That's fine
for a single dev server; swap for a Redis-backed limiter before scaling
to more than one process.
"""

import time
from collections import defaultdict

DEFAULT_WINDOW_SECONDS = 15 * 60

_attempts: dict[str, list[float]] = defaultdict(list)


def is_rate_limited(
    key: str,
    max_attempts: int,
    window_seconds: int = DEFAULT_WINDOW_SECONDS,
) -> bool:
    now = time.time()
    recent = [t for t in _attempts[key] if now - t < window_seconds]

    if len(recent) >= max_attempts:
        _attempts[key] = recent
        return True

    recent.append(now)
    _attempts[key] = recent
    return False
