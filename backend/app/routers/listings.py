from fastapi import APIRouter, Query, HTTPException, status
from typing import List, Optional

from app.models import Listing, ListingCreate
from app.database import listings_db

router = APIRouter()

# Helper to normalize database items on read
def normalize_item(item: dict) -> dict:
    if "status" not in item:
        item["status"] = "active"
    if "seller" not in item:
        item["seller"] = "AutoHub KE" if item.get("promoted") else "James M."
    return item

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
    status_filter: Optional[str] = "active" # Default to active listings only
):
    # Normalize database items
    normalized_db = [normalize_item(item) for item in listings_db]
    filtered = normalized_db.copy()

    # 1. Status Filter
    if status_filter and status_filter.lower() != "all":
        filtered = [item for item in filtered if item["status"] == status_filter]

    # 2. Search Query
    if q and q.strip():
        query_val = q.strip().lower()
        filtered = [
            item for item in filtered 
            if query_val in item["title"].lower() or query_val in item.get("description", "").lower()
        ]

    # 3. Search Topbar Location
    if search_loc and search_loc != "All":
        filtered = [item for item in filtered if item["locationKey"] == search_loc]

    # 4. Category Bar Filter
    if category and category != "All":
        filtered = [item for item in filtered if item["category"] == category]

    # 5. Condition Checkboxes
    if condition:
        filtered = [item for item in filtered if item["badge"] in condition]

    # 6. Price Min/Max Range
    if min_price is not None:
        filtered = [item for item in filtered if item["priceVal"] >= min_price]
    if max_price is not None:
        filtered = [item for item in filtered if item["priceVal"] <= max_price]

    # 7. Sidebar Locations Checkboxes
    if location:
        filtered = [item for item in filtered if item["locationKey"] in location]

    # 8. Seller Types Checkboxes
    if seller_type:
        filtered = [item for item in filtered if item["sellerType"] in seller_type]

    # Sorting
    if sort_by == "relevant":
        filtered.sort(
            key=lambda x: (not x.get("promoted", False), -int(x["id"]) if x["id"].isdigit() else 0)
        )
    elif sort_by == "newest":
        filtered.sort(
            key=lambda x: -int(x["id"]) if x["id"].isdigit() else 0
        )
    elif sort_by == "price_asc":
        filtered.sort(key=lambda x: x["priceVal"])
    elif sort_by == "price_desc":
        filtered.sort(key=lambda x: -x["priceVal"])

    return filtered

@router.post("", response_model=Listing, status_code=status.HTTP_201_CREATED)
def create_listing(listing_in: ListingCreate):
    existing_ids = [int(item["id"]) for item in listings_db if item["id"].isdigit()]
    next_id = str(max(existing_ids) + 1) if existing_ids else "1"
    
    new_listing = listing_in.dict()
    new_listing["id"] = next_id
    new_listing["time"] = "Just now"
    
    listings_db.insert(0, new_listing)
    return new_listing

@router.delete("/{listing_id}", status_code=status.HTTP_200_OK)
def delete_listing(listing_id: str):
    global listings_db
    for index, item in enumerate(listings_db):
        if item["id"] == listing_id:
            listings_db.pop(index)
            return {"detail": "Listing deleted successfully", "id": listing_id}
            
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"Listing with ID {listing_id} not found"
    )

@router.put("/{listing_id}/status", response_model=Listing, status_code=status.HTTP_200_OK)
def update_listing_status(listing_id: str, status_val: str):
    if status_val not in ["active", "pending", "flagged", "removed"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid status. Must be active, pending, flagged, or removed"
        )
        
    for item in listings_db:
        if item["id"] == listing_id:
            item["status"] = status_val
            return normalize_item(item)
            
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"Listing with ID {listing_id} not found"
    )
