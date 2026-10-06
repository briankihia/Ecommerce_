import datetime
from pydantic import BaseModel, Field
from typing import Optional, List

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
    contact: Optional[str] = Field(default="", description="Seller phone or WhatsApp number")
    images: Optional[List[str]] = Field(default=[], description="List of product image URLs")

class ListingCreate(ListingBase):
    pass

class Listing(ListingBase):
    id: str = Field(..., description="Unique string identifier")
    time: str = Field(..., description="Relative posting time statement, e.g. 2 min ago")

    model_config = {
        "from_attributes": True
    }

class ListingUpdate(BaseModel):
    emoji: Optional[str] = None
    title: Optional[str] = None
    price: Optional[str] = None
    priceVal: Optional[int] = None
    loc: Optional[str] = None
    locationKey: Optional[str] = None
    badge: Optional[str] = None
    promoted: Optional[bool] = None
    category: Optional[str] = None
    sellerType: Optional[str] = None
    description: Optional[str] = None
    contact: Optional[str] = None
    status: Optional[str] = None
    images: Optional[List[str]] = None

class OrderBase(BaseModel):
    listing_id: str = Field(..., description="ID of the listing being ordered")
    customer_name: str = Field(..., description="Customer's full name")
    customer_phone: str = Field(..., description="Customer's phone number")
    delivery_address: str = Field(..., description="Customer's delivery address")
    delivery_notes: Optional[str] = Field(default="", description="Any special delivery instructions")
    user_email: Optional[str] = Field(default=None, description="Email of the user placing the order")

class OrderCreate(OrderBase):
    pass

class Order(OrderBase):
    id: int
    status: str = Field(default="Pending", description="Order status: Pending, Dispatched, Delivered, Cancelled")
    created_at: datetime.datetime
    listing_title: Optional[str] = Field(default=None, description="Title of listing product")
    listing_emoji: Optional[str] = Field(default=None, description="Emoji icon of listing category")

    model_config = {
        "from_attributes": True
    }

class CategoryBase(BaseModel):
    name: str = Field(..., description="Category name, e.g. Phones & Tablets")
    emoji: str = Field(..., description="Emoji representing category")
    active: bool = Field(default=True, description="Active status of category")

class CategoryCreate(CategoryBase):
    pass

class Category(CategoryBase):
    pass

    model_config = {
        "from_attributes": True
    }
