#!/bin/sh
set -e

echo "Applying Alembic database migrations..."
alembic upgrade head

PORT="${PORT:-8000}"
echo "Starting Uvicorn server on 0.0.0.0:$PORT..."
# --no-proxy-headers: the app reads X-Forwarded-For itself, using
# TRUSTED_PROXY_HOPS, so that rate limits can't be bypassed with a forged header.
exec uvicorn app.main:app --host 0.0.0.0 --port "$PORT" --no-proxy-headers
