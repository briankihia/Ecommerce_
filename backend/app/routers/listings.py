from fastapi import APIRouter, Query, HTTPException, status, Depends, Request
from fastapi.responses import HTMLResponse
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List, Optional

from app.db.session import get_db
from app.db.models import Listing as DBListing, Category
from app.models import Listing, ListingCreate, ListingUpdate
from app.core.security import get_current_admin

router = APIRouter()

@router.get("", response_model=List[Listing])
def get_listings(
    q: Optional[str] = None,
    category: Optional[str] = None,
    search_loc: Optional[str] = None,
    condition: Optional[List[str]] = Query(None),
    location: Optional[List[str]] = Query(None),
    seller_type: Optional[List[str]] = Query(None),
    min_price: Optional[int] = None,
    max_price: Optional[int] = None,
    sort_by: str = "relevant",
    status_filter: Optional[str] = "active",
    db: Session = Depends(get_db)
):
    query = db.query(DBListing)

    # 1. Status Filter
    if status_filter and status_filter.lower() != "all":
        query = query.filter(DBListing.status == status_filter.lower())
        if status_filter.lower() == "active":
            active_cats = db.query(Category.name).filter(Category.active == True).all()
            active_cat_names = [c[0] for c in active_cats]
            query = query.filter(DBListing.category.in_(active_cat_names))

    # 2. Search Query
    if q and q.strip():
        term = f"%{q.strip().lower()}%"
        query = query.filter(
            or_(
                DBListing.title.ilike(term),
                DBListing.description.ilike(term)
            )
        )

    # 3. Search Topbar Location
    if search_loc and search_loc != "All":
        query = query.filter(DBListing.locationKey == search_loc)

    # 4. Category Bar Filter
    if category and category != "All":
        query = query.filter(DBListing.category == category)

    # 5. Condition Checkboxes
    if condition:
        query = query.filter(DBListing.badge.in_(condition))

    # 6. Price Range
    if min_price is not None:
        query = query.filter(DBListing.priceVal >= min_price)
    if max_price is not None:
        query = query.filter(DBListing.priceVal <= max_price)

    # 7. Sidebar Locations Checkboxes
    if location:
        query = query.filter(DBListing.locationKey.in_(location))

    # 8. Seller Types Checkboxes
    if seller_type:
        query = query.filter(DBListing.sellerType.in_(seller_type))

    # Sorting
    if sort_by == "relevant":
        # Promoted first, then newer items
        query = query.order_by(DBListing.promoted.desc(), DBListing.id.desc())
    elif sort_by == "newest":
        query = query.order_by(DBListing.id.desc())
    elif sort_by == "price_asc":
        query = query.order_by(DBListing.priceVal.asc())
    elif sort_by == "price_desc":
        query = query.order_by(DBListing.priceVal.desc())

    return query.all()

@router.get("/{listing_id}", response_model=Listing)
def get_single_listing(
    listing_id: str,
    db: Session = Depends(get_db)
):
    db_listing = db.query(DBListing).filter(DBListing.id == listing_id).first()
    if not db_listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Listing with ID {listing_id} not found"
        )
    return db_listing

@router.get("/{listing_id}/share", response_class=HTMLResponse)
def get_listing_share_preview(
    listing_id: str,
    request: Request,
    db: Session = Depends(get_db)
):
    db_listing = db.query(DBListing).filter(DBListing.id == listing_id).first()
    if not db_listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Listing with ID {listing_id} not found"
        )
    
    img_url = ""
    if db_listing.images and len(db_listing.images) > 0:
        raw_img = db_listing.images[0]
        if raw_img.startswith("http://") or raw_img.startswith("https://"):
            img_url = raw_img
        elif raw_img.startswith("/"):
            base = str(request.base_url).rstrip("/")
            img_url = f"{base}{raw_img}"
        else:
            base = str(request.base_url).rstrip("/")
            img_url = f"{base}/{raw_img}"
            
    title = f"{db_listing.title} - {db_listing.price} | QualityBei"
    description = f"{db_listing.loc} • {db_listing.category}. {db_listing.description or 'View more photos and order on QualityBei marketplace.'}"
    
    html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{title}</title>
    
    <!-- Open Graph / WhatsApp / Facebook Preview Tags -->
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="QualityBei" />
    <meta property="og:title" content="{title}" />
    <meta property="og:description" content="{description}" />
    {f'<meta property="og:image" content="{img_url}" />' if img_url else ''}
    
    <!-- Twitter Preview Tags -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="{title}" />
    <meta name="twitter:description" content="{description}" />
    {f'<meta name="twitter:image" content="{img_url}" />' if img_url else ''}

    <!-- Instant Forward to Frontend App -->
    <script>
        window.location.href = "/?listing={listing_id}";
    </script>
    <meta http-equiv="refresh" content="0; url=/?listing={listing_id}">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; text-align: center; padding: 40px; color: #333;">
    <h2 style="color: #1a7f4b;">{title}</h2>
    <p style="color: #666;">{description}</p>
    <p>Loading listing details... If you are not redirected automatically, <a href="/?listing={listing_id}" style="color: #1a7f4b; font-weight: bold;">click here</a>.</p>
</body>
</html>"""
    return HTMLResponse(content=html_content)

@router.post("", response_model=Listing, status_code=status.HTTP_201_CREATED)
def create_listing(
    listing_in: ListingCreate, 
    db: Session = Depends(get_db)
):
    # Find next incremental ID value safely
    ids = db.query(DBListing.id).all()
    max_val = 0
    for id_tup in ids:
        val = id_tup[0]
        if val.isdigit():
            max_val = max(max_val, int(val))
    next_id = str(max_val + 1)
    
    db_listing = DBListing(
        id=next_id,
        emoji=listing_in.emoji,
        title=listing_in.title,
        price=listing_in.price,
        priceVal=listing_in.priceVal,
        loc=listing_in.loc,
        locationKey=listing_in.locationKey,
        badge=listing_in.badge,
        promoted=listing_in.promoted,
        category=listing_in.category,
        sellerType=listing_in.sellerType,
        description=listing_in.description or "",
        status="active",
        seller=listing_in.seller or "Admin User",
        contact=listing_in.contact or "",
        images=listing_in.images or [],
        time="Just now"
    )
    db.add(db_listing)
    db.commit()
    db.refresh(db_listing)
    return db_listing

@router.delete("/{listing_id}", status_code=status.HTTP_200_OK)
def delete_listing(
    listing_id: str, 
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin)
):
    db_listing = db.query(DBListing).filter(DBListing.id == listing_id).first()
    if not db_listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Listing with ID {listing_id} not found"
        )
        
    db.delete(db_listing)
    db.commit()
    return {"detail": "Listing deleted successfully", "id": listing_id}

@router.put("/{listing_id}/status", response_model=Listing, status_code=status.HTTP_200_OK)
def update_listing_status(
    listing_id: str, 
    status_val: str, 
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin)
):
    if status_val not in ["active", "pending", "flagged", "removed"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid status. Must be active, pending, flagged, or removed"
        )
        
    db_listing = db.query(DBListing).filter(DBListing.id == listing_id).first()
    if not db_listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Listing with ID {listing_id} not found"
        )
        
    db_listing.status = status_val
    db.commit()
    db.refresh(db_listing)
    return db_listing

@router.put("/{listing_id}", response_model=Listing, status_code=status.HTTP_200_OK)
def update_listing_details(
    listing_id: str,
    listing_update: ListingUpdate,
    db: Session = Depends(get_db),
    current_admin = Depends(get_current_admin)
):
    db_listing = db.query(DBListing).filter(DBListing.id == listing_id).first()
    if not db_listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Listing with ID {listing_id} not found"
        )
        
    # Update fields that are provided in request body
    update_data = listing_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_listing, field, value)
        
    db.commit()
    db.refresh(db_listing)
    return db_listing
