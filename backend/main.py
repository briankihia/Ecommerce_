import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import uvicorn

from app.config import settings
from app.routers import listings, auth, upload, orders, categories
from app.db.session import SessionLocal
from app.db.init_db import init_db

# Ensure static directories exist before mounting
os.makedirs("static/uploads", exist_ok=True)

# 1. Initialize Supabase PostgreSQL database tables & seed mock data
db = SessionLocal()
try:
    init_db(db)
finally:
    db.close()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
)

# 2. CORS configuration
allow_origins = []
allow_origin_regex = None

if "*" in settings.ALLOWED_ORIGINS:
    # To support allow_credentials=True with wildcard, we use a regex pattern
    allow_origin_regex = r"https?://.*"
else:
    allow_origins = settings.ALLOWED_ORIGINS

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_origin_regex=allow_origin_regex,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. Mount Static Uploads Folder
app.mount("/static", StaticFiles(directory="static"), name="static")

# 4. Include routers
app.include_router(
    listings.router,
    prefix=f"{settings.API_V1_STR}/listings",
    tags=["listings"]
)
app.include_router(
    auth.router,
    prefix=f"{settings.API_V1_STR}/auth",
    tags=["auth"]
)
app.include_router(
    upload.router,
    prefix=f"{settings.API_V1_STR}/upload",
    tags=["upload"]
)
app.include_router(
    orders.router,
    prefix=f"{settings.API_V1_STR}/orders",
    tags=["orders"]
)
app.include_router(
    categories.router,
    prefix=f"{settings.API_V1_STR}/categories",
    tags=["categories"]
)

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/")
def root():
    return {
        "message": f"Welcome to {settings.PROJECT_NAME}",
        "version": settings.VERSION,
        "docs_url": "/docs"
    }

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    host = os.environ.get("HOST", "127.0.0.1")
    reload_env = os.environ.get("RELOAD", "True").lower() == "true"
    uvicorn.run("main:app", host=host, port=port, reload=reload_env)
