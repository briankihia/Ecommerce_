import type { Listing } from "./types";

const rawListings: Listing[] = [
  // Phones & Tablets (Original Items)
  {
    id: "1",
    emoji: "📱",
    title: "iPhone 15 Pro Max 256GB Space Black – Sealed Box",
    price: "KSh 145,000",
    priceVal: 145000,
    loc: "Westlands, NBI",
    locationKey: "Nairobi",
    time: "2 min ago",
    badge: "New",
    promoted: true,
    category: "Phones & Tablets",
    sellerType: "Shop",
    description: "Brand new sealed iPhone 15 Pro Max, 256GB Space Black. Comes with 1 year Apple official warranty. Delivery within Nairobi is free. Buy from a verified shop with confidence."
  },
  {
    id: "2",
    emoji: "📱",
    title: "iPhone 15 128GB Blue – Excellent condition, no scratches",
    price: "KSh 89,500",
    priceVal: 89500,
    loc: "Kilimani, NBI",
    locationKey: "Nairobi",
    time: "15 min ago",
    badge: "Used",
    category: "Phones & Tablets",
    sellerType: "Individual",
    description: "Slightly used iPhone 15 128GB in beautiful Blue color. Battery health at 96%. Screen protected since day one. Sold with original box and USB-C charging cable."
  },
  {
    id: "3",
    emoji: "📱",
    title: "iPhone 15 Plus 512GB Yellow – 1 month old with warranty",
    price: "KSh 118,000",
    priceVal: 118000,
    loc: "Mombasa",
    locationKey: "Mombasa",
    time: "1 hr ago",
    badge: "Used",
    promoted: true,
    category: "Phones & Tablets",
    sellerType: "Shop",
    description: "Yellow iPhone 15 Plus with massive 512GB storage. Only 1 month old, 11 months official warranty remaining. No dents or marks. Comes with a complimentary premium clear case."
  },
  {
    id: "4",
    emoji: "📱",
    title: "iPhone 15 Pro 256GB Natural Titanium – iCloud unlocked",
    price: "KSh 132,000",
    priceVal: 132000,
    loc: "Ngong Road, NBI",
    locationKey: "Nairobi",
    time: "2 hrs ago",
    badge: "Used",
    category: "Phones & Tablets",
    sellerType: "Individual",
    description: "iPhone 15 Pro 256GB in the signature Natural Titanium finish. Clean iCloud lock, ready for setup. FaceID and all functions perfectly functional. Selling to upgrade."
  },
  {
    id: "5",
    emoji: "📱",
    title: "iPhone 15 128GB Pink – Comes with full accessories",
    price: "KSh 82,000",
    priceVal: 82000,
    loc: "Thika, NBI",
    locationKey: "Nairobi",
    time: "3 hrs ago",
    badge: "New",
    category: "Phones & Tablets",
    sellerType: "Individual",
    description: "Brand new open box iPhone 15 128GB Pink. Box opened only to verify contents. Comes with brand new glass screen protector and standard fast charging adapter."
  },
  {
    id: "6",
    emoji: "📱",
    title: "iPhone 15 Pro Max 1TB Black Titanium – Brand new sealed",
    price: "KSh 195,000",
    priceVal: 195000,
    loc: "CBD, NBI",
    locationKey: "Nairobi",
    time: "4 hrs ago",
    badge: "New",
    promoted: true,
    category: "Phones & Tablets",
    sellerType: "Shop",
    description: "Ultimate storage capacity! iPhone 15 Pro Max 1TB Black Titanium. Factory sealed box, unlocked. Perfect for content creators and power users. Standard Apple warranty included."
  },
  {
    id: "7",
    emoji: "📱",
    title: "iPhone 15 256GB Midnight – Minor screen scratch, working perfectly",
    price: "KSh 76,000",
    priceVal: 76000,
    loc: "Kisumu",
    locationKey: "Kisumu",
    time: "5 hrs ago",
    badge: "Used",
    category: "Phones & Tablets",
    sellerType: "Individual",
    description: "iPhone 15 256GB Midnight. Has a minor hairline scratch on the screen that does not affect touch or view. Priced low for a quick sale. Clean IMEI and iCloud."
  },
  {
    id: "8",
    emoji: "📱",
    title: "iPhone 15 Pro 128GB – Genuine, traded for Samsung",
    price: "KSh 109,000",
    priceVal: 109000,
    loc: "Ruiru, NBI",
    locationKey: "Nairobi",
    time: "6 hrs ago",
    badge: "Refurb",
    category: "Phones & Tablets",
    sellerType: "Shop",
    description: "Refurbished iPhone 15 Pro 128GB. Fully tested, graded as Grade A (Like New condition). Battery replaced with original Apple part. Sold with 6-month shop warranty."
  },
  {
    id: "9",
    emoji: "📱",
    title: "iPhone 15 Plus 256GB Blue – 2 months old, glass protector on",
    price: "KSh 105,000",
    priceVal: 105000,
    loc: "Lavington, NBI",
    locationKey: "Nairobi",
    time: "Yesterday",
    badge: "Used",
    category: "Phones & Tablets",
    sellerType: "Individual",
    description: "Gently used Blue iPhone 15 Plus, 256GB. Battery health at 99%. Used with a shockproof case. Free screen protector already installed. Selling to downsize."
  },
  {
    id: "10",
    emoji: "📱",
    title: "iPhone 15 64GB – Price is negotiable, selling urgently",
    price: "KSh 68,000",
    priceVal: 68000,
    loc: "Nakuru",
    locationKey: "Nakuru",
    time: "Yesterday",
    badge: "Used",
    category: "Phones & Tablets",
    sellerType: "Individual",
    description: "iPhone 15 64GB in Black. Minor scuffs on the aluminum frame, screen is perfect. Urgent sale because I need school fees. Price slightly negotiable for cash buyers."
  },

  // Electronics
  {
    id: "11",
    emoji: "💻",
    title: "MacBook Pro 16\" M2 Pro 16GB/512GB Space Gray",
    price: "KSh 220,000",
    priceVal: 220000,
    loc: "Kilimani, NBI",
    locationKey: "Nairobi",
    time: "3 hrs ago",
    badge: "Used",
    category: "Electronics",
    sellerType: "Shop",
    description: "Mint condition MacBook Pro 16-inch with Apple M2 Pro chip, 16GB unified memory, and 512GB SSD. battery health is 98% with only 45 cycles. Comes with original Apple 140W USB-C charger."
  },
  {
    id: "12",
    emoji: "🎧",
    title: "Sony WH-1000XM5 Wireless Noise Cancelling Headphones",
    price: "KSh 38,000",
    priceVal: 38000,
    loc: "Mombasa",
    locationKey: "Mombasa",
    time: "5 hrs ago",
    badge: "New",
    category: "Electronics",
    sellerType: "Shop",
    description: "Brand new sealed Sony WH-1000XM5. Industry-leading noise cancellation, up to 30 hours of battery life, and crystal-clear hands-free calling. Available in Black and Silver."
  },

  // Cars
  {
    id: "13",
    emoji: "🚗",
    title: "Toyota Vanguard 2016 - Black Pearl, 4WD",
    price: "KSh 2,450,000",
    priceVal: 2450000,
    loc: "Langata, NBI",
    locationKey: "Nairobi",
    time: "10 hrs ago",
    badge: "Used",
    promoted: true,
    category: "Cars",
    sellerType: "Shop",
    description: "Toyota Vanguard 2016 model, 2400cc petrol, 4WD, automatic transmission, dark interior, clean leather seats, push-to-start, alloy rims, reverse camera. Buy-and-drive condition. Financing available."
  },
  {
    id: "14",
    emoji: "🚗",
    title: "Mazda Demio 2018 – Low Mileage, Lady Owned",
    price: "KSh 950,000",
    priceVal: 950000,
    loc: "Nakuru",
    locationKey: "Nakuru",
    time: "1 day ago",
    badge: "Used",
    category: "Cars",
    sellerType: "Individual",
    description: "Excellent daily runner Mazda Demio 2018. Fuel efficient 1300cc SkyActiv engine. Low mileage of 52,000 km. Regularly serviced, lady-owned, clean dark interior, CD/Screen player."
  },

  // Property
  {
    id: "15",
    emoji: "🏠",
    title: "Modern 2 Bedroom Apartment to Let in Kilimani",
    price: "KSh 75,000",
    priceVal: 75000,
    loc: "Kilimani, NBI",
    locationKey: "Nairobi",
    time: "1 day ago",
    badge: "New",
    category: "Property",
    sellerType: "Shop",
    description: "Spacious and modern 2-bedroom (all ensuite) apartment. Features a fully equipped gym, swimming pool, backup generator, high-speed lifts, borehole water, and 24/7 security. Ready for immediate occupation."
  },
  {
    id: "16",
    emoji: "🗺️",
    title: "1/8 Acre Plot for Sale in Ruiru (Near bypass)",
    price: "KSh 3,200,000",
    priceVal: 3200000,
    loc: "Ruiru, NBI",
    locationKey: "Nairobi",
    time: "2 days ago",
    badge: "New",
    category: "Property",
    sellerType: "Individual",
    description: "Prime residential 1/8 acre plot in Ruiru, located just 1.5km from the Eastern Bypass. Ready freehold title deed, red soil, developed neighborhood with water and electricity on site. Ideal for a family home."
  },

  // Furniture
  {
    id: "17",
    emoji: "🛋️",
    title: "L-Shaped Fabric Sofa Set - 5 Seater (Custom Colors)",
    price: "KSh 45,000",
    priceVal: 45000,
    loc: "Mombasa Road, NBI",
    locationKey: "Nairobi",
    time: "4 hrs ago",
    badge: "New",
    category: "Furniture",
    sellerType: "Shop",
    description: "Elegant L-shaped 5-seater sofa set upholstered in heavy fabric. Sturdy wooden frame, high-density foam cushions. Custom colors available on request. Delivered within 3 days."
  },
  {
    id: "18",
    emoji: "🪵",
    title: "Solid Mahogany Coffee Table - Handcrafted",
    price: "KSh 15,000",
    priceVal: 15000,
    loc: "Kisumu",
    locationKey: "Kisumu",
    time: "2 days ago",
    badge: "Used",
    category: "Furniture",
    sellerType: "Individual",
    description: "Sturdy coffee table handcrafted from authentic solid mahogany wood. Glossy varnish finish, drawer storage at the bottom. Very good condition, selling due to relocation."
  },

  // Fashion
  {
    id: "19",
    emoji: "🥾",
    title: "Waterproof Leather Designer Boots - Men",
    price: "KSh 4,500",
    priceVal: 4500,
    loc: "CBD, NBI",
    locationKey: "Nairobi",
    time: "8 hrs ago",
    badge: "New",
    category: "Fashion",
    sellerType: "Shop",
    description: "Premium quality men's leather boots. Perfect for rough terrains and casual styling. Breathable mesh inner lining, slip-resistant rubber soles. All sizes (39-45) available."
  },
  {
    id: "20",
    emoji: "🧥",
    title: "Unisex Vintage Denim Jacket - Grade 1 Mitumba",
    price: "KSh 2,200",
    priceVal: 2200,
    loc: "Eldoret",
    locationKey: "Eldoret",
    time: "3 days ago",
    badge: "Used",
    category: "Fashion",
    sellerType: "Individual",
    description: "Grade A vintage denim jacket. Thick denim material, oversized fit, unique vintage buttons. Fits sizes Medium to Large. No tears or stains, washed and sanitized."
  },

  // Jobs
  {
    id: "21",
    emoji: "💼",
    title: "Experienced Corporate/Family Driver Needed",
    price: "KSh 35,000",
    priceVal: 35000,
    loc: "Westlands, NBI",
    locationKey: "Nairobi",
    time: "2 hrs ago",
    badge: "New",
    category: "Jobs",
    sellerType: "Shop",
    description: "Looking for a family/corporate driver. Must have a clean driving license, valid PSV badge, certificate of good conduct, and at least 5 years experience driving within Nairobi. Shift: Monday to Saturday."
  },

  // Services
  {
    id: "22",
    emoji: "🛠️",
    title: "Professional Plumbing & Drain Unblocking Services",
    price: "KSh 1,500",
    priceVal: 1500,
    loc: "Kilimani, NBI",
    locationKey: "Nairobi",
    time: "1 hr ago",
    badge: "New",
    category: "Services",
    sellerType: "Individual",
    description: "Certified plumber offering quick solutions for blocked drains, leaking pipes, tap installation, toilet repair, and hot shower repairs. Affordable rates, available 24/7 for emergencies."
  },

  // Agriculture
  {
    id: "23",
    emoji: "🌾",
    title: "Organic Fertilizer - 50Kg Bag (High Yield)",
    price: "KSh 3,500",
    priceVal: 3500,
    loc: "Eldoret",
    locationKey: "Eldoret",
    time: "12 hrs ago",
    badge: "New",
    category: "Agriculture",
    sellerType: "Shop",
    description: "Rich organic manure/fertilizer packed in 50kg bags. Promotes fast crop root development, improves soil texture, and maximizes crop yields. Bulk orders enjoy discounts."
  }
];

export const initialListings: Listing[] = rawListings.map((l) => ({
  ...l,
  contact: l.contact || "0704 041 643",
}));
