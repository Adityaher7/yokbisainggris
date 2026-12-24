import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from yokbisainggris_api.api.routes.auth import router as auth_router
from yokbisainggris_api.api.routes.invitation import (
    router as invitation_router,
)
from yokbisainggris_api.api.routes.learning import router as learning_router
from yokbisainggris_api.api.routes.profile import router as profile_router
from yokbisainggris_api.core.auth import CSRF_HEADER_NAME
from yokbisainggris_api.core.config import settings

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    debug=settings.debug,
)
app.include_router(auth_router)
app.include_router(profile_router)
app.include_router(invitation_router)
app.include_router(learning_router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[*settings.cors_origins, "http://localhost", "capacitor://localhost"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", CSRF_HEADER_NAME],
)


@app.get("/health", tags=["Health"])
def health_check() -> dict[str, str]:
    return {"status": "ok"}


if __name__ == "__main__":
    uvicorn.run(
        "yokbisainggris_api.main:app",
        host=settings.api_host,
        port=settings.api_port,
        reload=settings.app_env == "development",
    )