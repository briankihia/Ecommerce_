from sqlalchemy.orm import Session
from sqlalchemy import text

from app.db.session import engine, Base
from app.db.models import User, Listing, Category
from app.database import listings_db
from app.core.security import get_password_hash

def init_db(db: Session):
    # 1. Create tables if they do not exist
    Base.metadata.create_all(bind=engine)

    # 1.1 Ensure newly added columns exist in existing PostgreSQL tables
    try:
        with engine.connect() as conn:
            conn.execute(text("ALTER TABLE listings ADD COLUMN IF NOT EXISTS contact VARCHAR;"))
            conn.commit()
    except Exception as e:
        print("Schema migration note:", e)

    # 2. Seed Default Admin User
    admin_user = db.query(User).filter(User.email.in_(["admin@qualitybei.co.ke", "admin@market.co.ke"])).first()
    if not admin_user:
        hashed_password = get_password_hash("adminpassword123")
        db_admin = User(
            email="admin@qualitybei.co.ke",
            hashed_password=hashed_password,
            role="admin",
            status="active"
        )
        db.add(db_admin)
        db.commit()
        print("Seeded default admin user: admin@qualitybei.co.ke / adminpassword123")

    # 3. Seed Mock Listings if table is empty
    listings_count = db.query(Listing).count()
    if listings_count == 0:
        for item in listings_db:
            # Map mock listings into PostgreSQL rows
            db_listing = Listing(
                id=item["id"],
                emoji=item["emoji"],
                title=item["title"],
                price=item["price"],
                priceVal=item["priceVal"],
                loc=item["loc"],
                locationKey=item["locationKey"],
                badge=item["badge"],
                promoted=item.get("promoted", False),
                category=item["category"],
                sellerType=item["sellerType"],
                description=item.get("description", ""),
                status=item.get("status", "active"),
                seller=item.get("seller", "AutoHub KE" if item.get("promoted") else "James M."),
                contact=item.get("contact", "0704 041 643"),
                images=item.get("images", []),
                time=item["time"]
            )
            db.add(db_listing)
        db.commit()
        print(f"Seeded {len(listings_db)} initial listings to Supabase PostgreSQL.")

    # 4. Seed Default Categories if table is empty
    categories_count = db.query(Category).count()
    if categories_count == 0:
        default_categories = [
            {"name": "Phones & Tablets", "emoji": "📱", "active": True},
            {"name": "Electronics", "emoji": "💻", "active": True},
            {"name": "Cars", "emoji": "🚗", "active": True},
            {"name": "Property", "emoji": "🏠", "active": True},
            {"name": "Furniture", "emoji": "🛋️", "active": True},
            {"name": "Fashion", "emoji": "👕", "active": True},
            {"name": "Jobs", "emoji": "💼", "active": True},
            {"name": "Services", "emoji": "🛠️", "active": True},
            {"name": "Agriculture", "emoji": "🌾", "active": True},
        ]
        for cat in default_categories:
            db_cat = Category(
                name=cat["name"],
                emoji=cat["emoji"],
                active=cat["active"]
            )
            db.add(db_cat)
        db.commit()
        print("Seeded default categories to Supabase PostgreSQL.")
