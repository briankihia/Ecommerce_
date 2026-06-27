from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.db.session import get_db
from app.db.models import Order, Listing
from app.models import OrderCreate, Order as OrderSchema
from app.core.security import get_current_admin, get_current_user

router = APIRouter()

@router.post("", response_model=OrderSchema, status_code=status.HTTP_201_CREATED)
def place_order(
    order_in: OrderCreate, 
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    # Verify target listing exists
    listing = db.query(Listing).filter(Listing.id == order_in.listing_id).first()
    if not listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Listing with ID {order_in.listing_id} not found"
        )
    
    new_order = Order(
        listing_id=order_in.listing_id,
        customer_name=order_in.customer_name,
        customer_phone=order_in.customer_phone,
        delivery_address=order_in.delivery_address,
        delivery_notes=order_in.delivery_notes,
        status="Pending",
        user_email=current_user.email
    )
    db.add(new_order)
    db.commit()
    db.refresh(new_order)
    return new_order

@router.get("/my", response_model=List[OrderSchema], status_code=status.HTTP_200_OK)
def get_my_orders(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    # Returns only orders created by the currently authenticated customer
    return db.query(Order).filter(Order.user_email == current_user.email).order_by(Order.created_at.desc()).all()

@router.get("", response_model=List[OrderSchema], status_code=status.HTTP_200_OK)
def get_orders(
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin)
):
    # Returns all orders sorted by date desc (requires authenticated admin token)
    return db.query(Order).order_by(Order.created_at.desc()).all()

@router.put("/{order_id}/status", response_model=OrderSchema, status_code=status.HTTP_200_OK)
def update_order_status(
    order_id: int, 
    status_val: str, 
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin)
):
    if status_val not in ["Pending", "Dispatched", "Delivered", "Cancelled"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid status values. Allowed: Pending, Dispatched, Delivered, Cancelled"
        )
        
    db_order = db.query(Order).filter(Order.id == order_id).first()
    if not db_order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with ID {order_id} not found"
        )
        
    db_order.status = status_val
    db.commit()
    db.refresh(db_order)
    return db_order
