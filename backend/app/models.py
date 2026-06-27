from pydantic import BaseModel, Field
from typing import Optional

class ListingBase(BaseModel):
    emoji: str = Field(..., description="Emoji representation or icon of the category")
    title: str = Field(..., description="Listing title")
    price: str = Field(..., description="Formatted display price, e.g. KSh 145,000")
    priceVal: int = Field(..., description="Numeric price value for filters and sorting")
    loc: str = Field(..., description="Detailed neighborhood location text")
    locationKey: str = Field(..., description="Normalized location key: Nairobi, Mombasa, Kisumu, Nakuru, Eldoret")
    badge: str = Field(..., description="Condition badge: New, Used, Refurb")
    promoted: bool = Field(default=False, description="Is it featured/promoted?")
    category: str = Field(..., description="Category: Phones & Tablets, Electronics, etc.")
    sellerType: str = Field(..., description="Seller Type: Individual, Shop")
    description: Optional[str] = Field(default="", description="Detailed description of the listing")
    status: str = Field(default="active", description="Listing status: active, pending, flagged, removed")
    seller: str = Field(default="Admin User", description="Name of the seller")

class ListingCreate(ListingBase):
    pass

class Listing(ListingBase):
    id: str = Field(..., description="Unique string identifier")
    time: str = Field(..., description="Relative posting time statement, e.g. 2 min ago")
