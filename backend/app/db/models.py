import datetime
from sqlalchemy import Column, Integer, String, Boolean, Text, JSON, DateTime
from app.db.session import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=True)
    role = Column(String, default="admin", nullable=False)
    status = Column(String, default="active", nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Listing(Base):
    __tablename__ = "listings"

    id = Column(String, primary_key=True, index=True)
    emoji = Column(String, nullable=False)
    title = Column(String, nullable=False)
    price = Column(String, nullable=False)
    priceVal = Column(Integer, nullable=False)
    loc = Column(String, nullable=False)
    locationKey = Column(String, nullable=False)
    badge = Column(String, nullable=False)
    promoted = Column(Boolean, default=False, nullable=False)
    category = Column(String, nullable=False)
    sellerType = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String, default="active", nullable=False)
    seller = Column(String, default="Admin User", nullable=False)
    contact = Column(String, nullable=True)
    images = Column(JSON, nullable=True)  # List of image URLs
    time = Column(String, nullable=False)

class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    listing_id = Column(String, nullable=False)
    customer_name = Column(String, nullable=False)
    customer_phone = Column(String, nullable=False)
    delivery_address = Column(String, nullable=False)
    delivery_notes = Column(Text, nullable=True)
    status = Column(String, default="Pending", nullable=False)  # Pending, Dispatched, Delivered, Cancelled
    user_email = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Category(Base):
    __tablename__ = "categories"

    name = Column(String, primary_key=True, index=True)
    emoji = Column(String, nullable=False)
    active = Column(Boolean, default=True, nullable=False)
