# ==============================================================================
# Stage 1: Build React 19 Frontend Bundle with Node 22 + esbuild
# ==============================================================================
FROM node:22-alpine AS frontend-builder

WORKDIR /app/frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY frontend/build.js ./
COPY frontend/public ./public
COPY frontend/src ./src

COPY data/syllabus_catalog_1_10.json data/ncert_manifest.json /app/data/
COPY frontend/bundle-studio.py ./
RUN apk add --no-cache python3 && python3 bundle-studio.py && node build.js

# ==============================================================================
# Stage 2: Python 3.12 FastAPI Runtime
# ==============================================================================
FROM python:3.12-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    HOST=0.0.0.0 \
    PORT=8000 \
    DISABLE_UPLOAD=1 DEBUG=False \
    LLM_PROVIDER=fallback \
    EMBEDDING_PROVIDER=scikit \
    PERSISTENCE_MODE=in_memory

WORKDIR /app

COPY backend/requirements.txt ./backend/requirements.txt
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r backend/requirements.txt

COPY backend ./backend
COPY data/ncert_manifest.json ./data/ncert_manifest.json
COPY --from=frontend-builder /app/frontend/build ./frontend/build

RUN useradd --create-home --shell /bin/bash appuser \
    && mkdir -p /app/data/lesson_cache \
    && chown -R appuser:appuser /app

USER appuser

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD python -c "import os, urllib.request; urllib.request.urlopen(f'http://127.0.0.1:{os.getenv(\"PORT\", \"8000\")}/api/health', timeout=3)"

CMD ["sh", "-c", "exec uvicorn backend.app.main:app --no-proxy-headers --host 0.0.0.0 --port ${PORT:-8000}"]
