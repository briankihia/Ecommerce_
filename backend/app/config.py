import os

# Parse .env file manually to set environment variables
base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
env_path = os.path.join(base_dir, ".env")
if os.path.exists(env_path):
    with open(env_path) as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, val = line.split("=", 1)
                os.environ.setdefault(key, val)

class Settings:
    PROJECT_NAME: str = "QualityBei API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    ALLOWED_ORIGINS: list = [
        origin.strip().rstrip("/") for origin in os.environ.get(
            "ALLOWED_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,https://qualitybei.duckdns.org,http://qualitybei.duckdns.org"
        ).split(",")
        if origin.strip()
    ]

    _db_url: str = os.environ.get("DATABASE_URL", "")
    DATABASE_URL: str = _db_url.replace("postgres://", "postgresql://", 1) if _db_url.startswith("postgres://") else _db_url
    JWT_SECRET_KEY: str = os.environ.get("JWT_SECRET_KEY", "454fa3cbb89be5a73ad1fbd3bf7e45ad12c3f8ee4030438cfebdfad89dbe7e14")
    JWT_ALGORITHM: str = os.environ.get("JWT_ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.environ.get("ACCESS_TOKEN_EXPIRE_MINUTES", 120))
    GOOGLE_CLIENT_ID: str = os.environ.get("GOOGLE_CLIENT_ID", "")
    UPLOAD_DIR: str = os.environ.get("UPLOAD_DIR", "static/uploads")

settings = Settings()
