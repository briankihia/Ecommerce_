from fastapi import APIRouter, Query, HTTPException, status
from typing import List, Optional
import time

from app.models import Listing, ListingCreate
from app.database import listings_db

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
    sort_by: str = "relevant"
):
    filtered = listings_db.copy()

    # 1. Search Query
    if q and q.strip():
        query_val = q.strip().lower()
        filtered = [
            item for item in filtered 
            if query_val in item["title"].lower() or query_val in item.get("description", "").lower()
        ]

    # 2. Search Topbar Location
    if search_loc and search_loc != "All":
        filtered = [item for item in filtered if item["locationKey"] == search_loc]

    # 3. Category Bar Filter
    if category and category != "All":
        filtered = [item for item in filtered if item["category"] == category]

    # 4. Condition Checkboxes
    if condition:
        # FastAPI might receive list of conditions or singular
        filtered = [item for item in filtered if item["badge"] in condition]

    # 5. Price Min/Max Range
    if min_price is not None:
        filtered = [item for item in filtered if item["priceVal"] >= min_price]
    if max_price is not None:
        filtered = [item for item in filtered if item["priceVal"] <= max_price]

    # 6. Sidebar Locations Checkboxes
    if location:
        filtered = [item for item in filtered if item["locationKey"] in location]

    # 7. Seller Types Checkboxes
    if seller_type:
        filtered = [item for item in filtered if item["sellerType"] in seller_type]

    # Sorting
    if sort_by == "relevant":
        # Promoted first, then sorted by id descending (newest)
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
    # Generate unique ID
    existing_ids = [int(item["id"]) for item in listings_db if item["id"].isdigit()]
    next_id = str(max(existing_ids) + 1) if existing_ids else "1"
    
    new_listing = listing_in.dict()
    new_listing["id"] = next_id
    new_listing["time"] = "Just now"
    
    listings_db.insert(0, new_listing)
    return new_listing
