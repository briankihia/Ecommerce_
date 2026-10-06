import os
import uuid
from typing import List
from fastapi import APIRouter, UploadFile, File, HTTPException, status
from PIL import Image, ImageOps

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
            
            # Load image and correct smartphone camera EXIF orientation (fixes sideways photos)
            raw_image = Image.open(file.file)
            image = ImageOps.exif_transpose(raw_image)
            
            # Ultra-HD max dimension boundary (2048x2048): preserves crystal clear detail on Retina & 4K screens
            # Only downscales if image exceeds 2048px on longest side, using high-precision Lanczos filter
            if max(image.size) > 2048:
                image.thumbnail((2048, 2048), Image.Resampling.LANCZOS)
            
            file_format = image.format or ("PNG" if ext == ".png" else "WEBP" if ext == ".webp" else "JPEG")
            
            # Handle alpha transparency and color modes
            if file_format in ("JPEG", "JPG"):
                if image.mode in ("RGBA", "LA", "P"):
                    background = Image.new("RGB", image.size, (255, 255, 255))
                    if image.mode == "P":
                        image = image.convert("RGBA")
                    alpha = image.split()[3] if len(image.split()) >= 4 else None
                    if alpha:
                        background.paste(image, mask=alpha)
                    else:
                        background.paste(image)
                    image = background
                elif image.mode != "RGB":
                    image = image.convert("RGB")
                    
                # High-fidelity save: quality 94 with 4:4:4 chroma subsampling (no color blur on fine details)
                image.save(filepath, format="JPEG", quality=94, subsampling=0, optimize=True)
            elif file_format == "WEBP":
                image.save(filepath, format="WEBP", quality=94, method=6)
            elif file_format == "PNG":
                image.save(filepath, format="PNG", optimize=True)
            else:
                image.save(filepath, format=file_format, quality=94, optimize=True)
            
            # Append relative URL
            saved_urls.append(f"/static/uploads/{unique_name}")
            
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to process image '{file.filename}': {str(e)}"
            )
            
    return saved_urls
