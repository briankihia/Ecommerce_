export interface Listing {
  id: string;
  emoji: string;
  title: string;
  price: string; // e.g. "KSh 145,000"
  priceVal: number; // e.g. 145000 (extracted number for filtering & sorting)
  loc: string; // e.g. "Westlands, NBI"
  locationKey: string; // normalized: "Nairobi" | "Mombasa" | "Kisumu" | "Nakuru" | "Eldoret"
  time: string;
  badge: "New" | "Used" | "Refurb";
  promoted?: boolean;
  category: string; // e.g. "Phones & Tablets"
  sellerType: "Individual" | "Shop";
  description?: string;
  status?: string;
  seller?: string;
  contact?: string;
  images?: string[]; // Multiple image URLs
}

export interface FilterState {
  conditions: {
    New: boolean;
    Used: boolean;
    Refurb: boolean;
  };
  priceMin: string;
  priceMax: string;
  locations: {
    Nairobi: boolean;
    Mombasa: boolean;
    Kisumu: boolean;
    Nakuru: boolean;
    Eldoret: boolean;
  };
  sellerTypes: {
    Individual: boolean;
    Shop: boolean;
  };
}

export interface Order {
  id: number;
  listing_id: string;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  delivery_notes?: string;
  status: "Pending" | "Dispatched" | "Delivered" | "Cancelled";
  created_at: string;
  listing_title?: string;
  listing_emoji?: string;
}

export interface Category {
  name: string;
  emoji: string;
  active: boolean;
}
