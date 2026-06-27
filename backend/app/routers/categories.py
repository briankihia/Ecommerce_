from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.db.session import get_db
from app.db.models import Category
from app.models import Category as CategorySchema
from app.core.security import get_current_admin

router = APIRouter()

@router.get("", response_model=List[CategorySchema], status_code=status.HTTP_200_OK)
def get_categories(db: Session = Depends(get_db)):
    # Returns all categories sorted by name
    return db.query(Category).order_by(Category.name.asc()).all()

@router.put("/{category_name}/toggle", response_model=CategorySchema, status_code=status.HTTP_200_OK)
def toggle_category(
    category_name: str,
    db: Session = Depends(get_db),
    current_admin = Depends(get_current_admin)
):
    category = db.query(Category).filter(Category.name == category_name).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Category '{category_name}' not found"
        )
        
    category.active = not category.active
    db.commit()
    db.refresh(category)
    return category
