import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from yokbisainggris_api.api.routes.ai_tutor import router as ai_tutor_router
from yokbisainggris_api.api.routes.auth import router as auth_router
from yokbisainggris_api.api.routes.consent import router as consent_router
from yokbisainggris_api.api.routes.invitation import (
    router as invitation_router,
)
from yokbisainggris_api.api.routes.learning import router as learning_router
from yokbisainggris_api.api.routes.placement import router as placement_router
from yokbisainggris_api.api.routes.profile import router as profile_router
from yokbisainggris_api.api.routes.srs import router as srs_router
from yokbisainggris_api.core.auth import CSRF_HEADER_NAME
from yokbisainggris_api.core.config import settings
from yokbisainggris_api.core.observability import (
    REQUEST_ID_HEADER,
    RequestIdMiddleware,
    register_exception_handlers,
)
from yokbisainggris_api.db.session import engine

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    debug=settings.debug,
)
register_exception_handlers(app)
app.add_middleware(RequestIdMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[*settings.cors_origins, "http://localhost", "capacitor://localhost"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", CSRF_HEADER_NAME, REQUEST_ID_HEADER],
    expose_headers=[REQUEST_ID_HEADER],
)

app.include_router(auth_router)
app.include_router(profile_router)
app.include_router(invitation_router)
app.include_router(learning_router)
app.include_router(consent_router)
app.include_router(placement_router)
app.include_router(srs_router)
app.include_router(ai_tutor_router)


@app.get("/health", tags=["Health"])
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/ready", tags=["Health"])
def readiness_check() -> dict[str, str]:
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except Exception as exc:
        raise HTTPException(status_code=503, detail="Database unavailable") from exc
    return {"status": "ready"}


if __name__ == "__main__":
    uvicorn.run(
        "yokbisainggris_api.main:app",
        host=settings.api_host,
        port=settings.api_port,
        reload=settings.app_env == "development",
    )
