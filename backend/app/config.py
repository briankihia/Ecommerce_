import os

class Settings:
    PROJECT_NAME: str = "Classifieds Market API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    # CORS Origins allowed to make requests
    ALLOWED_ORIGINS: list = [
        "http://localhost:5173",      # Vite React server
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ]

settings = Settings()
