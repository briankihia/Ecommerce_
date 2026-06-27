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
            detail=f"Listing with ID {order_in.listing_id} not found in database"
        )
    
    new_order = Order(
        listing_id=order_in.listing_id,
        customer_name=order_in.customer_name,
        customer_phone=order_in.customer_phone,
        delivery_address=order_in.delivery_address,
        delivery_notes=order_in.delivery_notes or "",
        status="Pending",
        user_email=current_user.email
    )
    db.add(new_order)
    db.commit()
    db.refresh(new_order)
    
    return OrderSchema(
        id=new_order.id,
        listing_id=new_order.listing_id,
        customer_name=new_order.customer_name,
        customer_phone=new_order.customer_phone,
        delivery_address=new_order.delivery_address,
        delivery_notes=new_order.delivery_notes or "",
        status=new_order.status,
        user_email=new_order.user_email,
        created_at=new_order.created_at,
        listing_title=listing.title,
        listing_emoji=listing.emoji
    )

@router.get("/my", response_model=List[OrderSchema], status_code=status.HTTP_200_OK)
def get_my_orders(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    # Retrieve orders belonging to the user that are NOT cancelled
    orders = db.query(Order).filter(
        Order.user_email == current_user.email,
        Order.status != "Cancelled"
    ).order_by(Order.created_at.desc()).all()
    
    result = []
    for order in orders:
        listing = db.query(Listing).filter(Listing.id == order.listing_id).first()
        result.append(OrderSchema(
            id=order.id,
            listing_id=order.listing_id,
            customer_name=order.customer_name,
            customer_phone=order.customer_phone,
            delivery_address=order.delivery_address,
            delivery_notes=order.delivery_notes or "",
            status=order.status,
            user_email=order.user_email,
            created_at=order.created_at,
            listing_title=listing.title if listing else None,
            listing_emoji=listing.emoji if listing else None
        ))
            
    return result

@router.put("/{order_id}/cancel", response_model=OrderSchema, status_code=status.HTTP_200_OK)
def cancel_my_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    db_order = db.query(Order).filter(Order.id == order_id).first()
    if not db_order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with ID {order_id} not found"
        )
        
    # Verify order owner
    if db_order.user_email != current_user.email:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are only authorized to cancel your own checkout orders."
        )
        
    db_order.status = "Cancelled"
    db.commit()
    db.refresh(db_order)
    
    listing = db.query(Listing).filter(Listing.id == db_order.listing_id).first()
    return OrderSchema(
        id=db_order.id,
        listing_id=db_order.listing_id,
        customer_name=db_order.customer_name,
        customer_phone=db_order.customer_phone,
        delivery_address=db_order.delivery_address,
        delivery_notes=db_order.delivery_notes or "",
        status=db_order.status,
        user_email=db_order.user_email,
        created_at=db_order.created_at,
        listing_title=listing.title if listing else None,
        listing_emoji=listing.emoji if listing else None
    )

@router.get("", response_model=List[OrderSchema], status_code=status.HTTP_200_OK)
def get_orders(
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin)
):
    orders = db.query(Order).order_by(Order.created_at.desc()).all()
    
    result = []
    for order in orders:
        listing = db.query(Listing).filter(Listing.id == order.listing_id).first()
        result.append(OrderSchema(
            id=order.id,
            listing_id=order.listing_id,
            customer_name=order.customer_name,
            customer_phone=order.customer_phone,
            delivery_address=order.delivery_address,
            delivery_notes=order.delivery_notes or "",
            status=order.status,
            user_email=order.user_email,
            created_at=order.created_at,
            listing_title=listing.title if listing else None,
            listing_emoji=listing.emoji if listing else None
        ))
            
    return result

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
    
    listing = db.query(Listing).filter(Listing.id == db_order.listing_id).first()
    return OrderSchema(
        id=db_order.id,
        listing_id=db_order.listing_id,
        customer_name=db_order.customer_name,
        customer_phone=db_order.customer_phone,
        delivery_address=db_order.delivery_address,
        delivery_notes=db_order.delivery_notes or "",
        status=db_order.status,
        user_email=db_order.user_email,
        created_at=db_order.created_at,
        listing_title=listing.title if listing else None,
        listing_emoji=listing.emoji if listing else None
    )
