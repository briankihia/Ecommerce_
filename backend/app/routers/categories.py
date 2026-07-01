from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.db.session import get_db
from app.db.models import Category, Listing
from app.models import Category as CategorySchema, CategoryCreate
from app.core.security import get_current_admin

router = APIRouter()

@router.get("", response_model=List[CategorySchema], status_code=status.HTTP_200_OK)
def get_categories(db: Session = Depends(get_db)):
    # Returns all categories sorted by name
    return db.query(Category).order_by(Category.name.asc()).all()

@router.post("", response_model=CategorySchema, status_code=status.HTTP_201_CREATED)
def create_category(
    category_in: CategoryCreate,
    db: Session = Depends(get_db),
    current_admin = Depends(get_current_admin)
):
    # Case-insensitive uniqueness check for category name
    existing = db.query(Category).filter(Category.name.ilike(category_in.name)).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Category '{category_in.name}' already exists"
        )
    
    db_cat = Category(
        name=category_in.name,
        emoji=category_in.emoji,
        active=category_in.active
    )
    db.add(db_cat)
    db.commit()
    db.refresh(db_cat)
    return db_cat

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

@router.put("/{category_name}", response_model=CategorySchema, status_code=status.HTTP_200_OK)
def update_category(
    category_name: str,
    category_in: CategoryCreate,
    db: Session = Depends(get_db),
    current_admin = Depends(get_current_admin)
):
    category = db.query(Category).filter(Category.name == category_name).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Category '{category_name}' not found"
        )
    
    # If name is changing, ensure new name is unique
    if category_in.name.lower() != category_name.lower():
        existing = db.query(Category).filter(Category.name.ilike(category_in.name)).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Category '{category_in.name}' already exists"
            )
    
    # Update associated listings category string if the name changed
    if category_in.name != category_name:
        db.query(Listing).filter(Listing.category == category_name).update({Listing.category: category_in.name})
    
    # Update the Category itself
    db.query(Category).filter(Category.name == category_name).update({
        Category.name: category_in.name,
        Category.emoji: category_in.emoji,
        Category.active: category_in.active
    })
    db.commit()
    
    # Retrieve the updated category
    updated_category = db.query(Category).filter(Category.name == category_in.name).first()
    return updated_category
