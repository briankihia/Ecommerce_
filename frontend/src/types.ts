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
