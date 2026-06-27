import os
import uuid
from typing import List
from fastapi import APIRouter, UploadFile, File, HTTPException, status
from PIL import Image

from app.config import settings

router = APIRouter()

@router.post("", response_model=List[str], status_code=status.HTTP_201_CREATED)
async def upload_images(files: List[UploadFile] = File(...)):
    # Create static uploads directory if missing
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    
    saved_urls = []
    allowed_extensions = {".jpg", ".jpeg", ".png", ".webp", ".gif"}

    for file in files:
        # Validate file format extensions
        ext = os.path.splitext(file.filename)[1].lower()
        if ext not in allowed_extensions:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported file extension: '{file.filename}'. Allowed formats: JPG, PNG, WEBP, GIF."
            )
        
        try:
            # Generate unique filename
            unique_name = f"{uuid.uuid4().hex}{ext}"
            filepath = os.path.join(settings.UPLOAD_DIR, unique_name)
            
            # Load image and resize maintaining aspect-ratio
            image = Image.open(file.file)
            
            # Standard web listing size: limit max dimensions to 800x600 safely
            image.thumbnail((800, 600), Image.Resampling.LANCZOS)
            
            # Handle alpha channels if saving to JPEG format
            file_format = image.format or "JPEG"
            if file_format == "JPEG" and image.mode in ("RGBA", "LA"):
                background = Image.new("RGB", image.size, (255, 255, 255))
                # Paste alpha mask properly
                alpha = image.split()[3] if image.mode == "RGBA" else image.split()[1]
                background.paste(image, mask=alpha)
                image = background
            
            # Save file optimized
            image.save(filepath, format=file_format, quality=85, optimize=True)
            
            # Append relative URL
            saved_urls.append(f"/static/uploads/{unique_name}")
            
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to process image '{file.filename}': {str(e)}"
            )
            
    return saved_urls
