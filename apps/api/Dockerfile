FROM python:3.13-slim

WORKDIR /app

# Install uv
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

# Copy dependency files & README
COPY pyproject.toml uv.lock README.md ./

# Install dependencies without dev packages
RUN uv sync --frozen --no-dev --no-install-project

# Copy application code & migrations
COPY src ./src
COPY migrations ./migrations
COPY alembic.ini ./

# Install the project itself
RUN uv sync --frozen --no-dev

# Non-root user for security
RUN useradd --create-home appuser && chown -R appuser:appuser /app
USER appuser

EXPOSE 8000

CMD ["uv", "run", "--no-sync", "uvicorn", "yokbisainggris_api.main:app", "--host", "0.0.0.0", "--port", "8000"]