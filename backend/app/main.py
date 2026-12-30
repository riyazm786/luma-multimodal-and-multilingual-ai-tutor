import os
import secrets
from fastapi.security import HTTPBasic
from fastapi.responses import JSONResponse
from fastapi import HTTPException
import logging
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from backend.app.core.config import settings
from backend.app.api.school import PAGES_ORIGIN
from backend.app.core.hardware import detect_hardware_profile
from backend.app.api.routes import router as api_router

# Configure logging
logging.basicConfig(
    level=logging.INFO if settings.DEBUG else logging.WARNING,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("ai_tutor")

from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    hw = detect_hardware_profile()
    logger.info("==================================================================")
    logger.info(f"🚀 Starting {settings.PROJECT_TITLE} (v{settings.VERSION})")
    logger.info(f"System: {hw.get('os')} ({hw.get('architecture')}) | CPU cores: {hw.get('cpu_count_logical')}")
    logger.info(f"RAM: {hw.get('ram_available_gb')} GB free / {hw.get('ram_total_gb')} GB total")
    logger.info(f"GPU: {hw.get('gpu_name')} | VRAM: {hw.get('vram_gb')} GB")
    logger.info(f"LLM Provider: {settings.LLM_PROVIDER.upper()}")
    logger.info(f"Vector RAG Provider: {settings.EMBEDDING_PROVIDER.upper()}")
    logger.info("==================================================================")
    yield

app = FastAPI(
    title=settings.PROJECT_TITLE,
    version=settings.VERSION,
    description="Multimodal Adaptive Generative AI Tutor for Inclusive Education (Deaf learners and learners with Down syndrome).",
    lifespan=lifespan
)

adult_login = HTTPBasic(auto_error=False)


@app.middleware("http")
async def adult_deployment(request, call_next):
    """Separate adult deployments require authentication, including static pages."""
    password = os.getenv("LUMA_ADULT_PASSWORD")
    if request.headers.get("origin") == PAGES_ORIGIN and (
        not password or request.url.path not in ("/api/school-help", "/api/school-status", "/api/health/ai")
    ):
        return JSONResponse({"detail": "Hosted educator API required."}, status_code=403)
    if password and request.url.path != "/api/health":
        if len(password) < 16:
            return JSONResponse({"detail": "Adult access password is too short."}, status_code=503)
        try:
            credentials = await adult_login(request)
        except HTTPException:
            credentials = None
        if not credentials or credentials.username != "educator" or not secrets.compare_digest(
            credentials.password.encode(), password.encode()
        ):
            return JSONResponse({"detail": "Adult educator login required."}, status_code=401,
                                headers={"WWW-Authenticate": 'Basic realm="Adult educators only"'})
        request.state.adult = True
    response = await call_next(request)
    if password or request.url.path.startswith("/api/school-"):
        response.headers["Cache-Control"] = "private, no-store"
    if request.url.path == "/api/school-status" and not request.cookies.get("luma_session"):
        response.set_cookie("luma_session", secrets.token_urlsafe(24), httponly=True,
                            samesite="strict", secure=request.url.scheme == "https", path="/api")
    return response


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[PAGES_ORIGIN, "http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API Router
app.include_router(api_router, prefix=settings.API_V1_STR)

frontend_build_path = settings.CURRICULUM_DIR.parent.parent.parent.parent / "frontend" / "build"
if frontend_build_path.exists():
    app.mount("/static", StaticFiles(directory=frontend_build_path), name="static")

    if (frontend_build_path / "studio").is_dir():
        app.mount("/studio", StaticFiles(directory=frontend_build_path/"studio",html=True), name="studio")

    @app.get("/")
    async def serve_index():
        return FileResponse(frontend_build_path / "index.html")

    @app.get("/{file_name:path}")
    async def serve_spa_or_file(file_name: str):
        if file_name.startswith("api"):
            return None
        target = (frontend_build_path / file_name).resolve()
        if not target.is_relative_to(frontend_build_path.resolve()):
            from fastapi import HTTPException
            raise HTTPException(404)
        if target.exists() and target.is_file():
            return FileResponse(target)
        return FileResponse(frontend_build_path / "index.html")
else:
    @app.get("/")
    def root():
        return {
            "message": "Welcome to Multimodal Adaptive Generative AI for Inclusive Learning API",
            "docs": "/docs",
            "health": "/api/health",
            "hardware": "/api/hardware"
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host=settings.HOST, port=settings.PORT, reload=settings.DEBUG)
