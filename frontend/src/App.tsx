import React, { useState, useMemo } from "react";
import { Topbar } from "./components/Topbar";
import { CategoryBar } from "./components/CategoryBar";
import { SidebarFilters } from "./components/SidebarFilters";
import { SortBar } from "./components/SortBar";
import { ListingGrid } from "./components/ListingGrid";
import { PostAdModal } from "./components/PostAdModal";
import { ListingDetailModal } from "./components/ListingDetailModal";
import { initialListings } from "./mockData";
import type { Listing, FilterState } from "./types";

const ITEMS_PER_PAGE = 6;

function App() {
  // Listings state (initialized with mock data)
  const [listings, setListings] = useState<Listing[]>(initialListings);
  
  // Search parameters (query defaults to "iPhone 15" to match original UI state)
  const [searchQuery, setSearchQuery] = useState("iPhone 15");
  const [searchLocation, setSearchLocation] = useState("All");
  
  // Category state
  const [activeCategory, setActiveCategory] = useState("All");

  // Sidebar Filters (matching initial checked status in original HTML)
  const [filters, setFilters] = useState<FilterState>({
    conditions: {
      New: true,
      Used: true,
      Refurb: false,
    },
    priceMin: "",
    priceMax: "",
    locations: {
      Nairobi: true,
      Mombasa: false,
      Kisumu: false,
      Nakuru: false,
      Eldoret: false,
    },
    sellerTypes: {
      Individual: false,
      Shop: false,
    },
  });

  // Sorting and view mode
  const [sortBy, setSortBy] = useState("relevant");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Likes (saved item IDs)
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);

  // Modals state
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);

  // Toggle saving listing
  const handleLikeToggle = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Add new listing from modal
  const handleAddListing = (newListing: Listing) => {
    setListings((prev) => [newListing, ...prev]);
    // Reset page to 1
    setCurrentPage(1);
  };

  // Filter listings based on all inputs
  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      // 1. Search Query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesDesc = item.description?.toLowerCase().includes(query) || false;
        if (!matchesTitle && !matchesDesc) return false;
      }

      // 2. Search Topbar Location
      if (searchLocation !== "All") {
        if (item.locationKey !== searchLocation) return false;
      }

      // 3. Category Bar
      if (activeCategory !== "All") {
        if (item.category !== activeCategory) return false;
      }

      // 4. Condition Checkboxes (if any are checked, match listing badge)
      const { New, Used, Refurb } = filters.conditions;
      const isAnyConditionChecked = New || Used || Refurb;
      if (isAnyConditionChecked) {
        if (item.badge === "New" && !New) return false;
        if (item.badge === "Used" && !Used) return false;
        if (item.badge === "Refurb" && !Refurb) return false;
      }

      // 5. Price Min/Max Range
      if (filters.priceMin) {
        const min = parseInt(filters.priceMin, 10);
        if (item.priceVal < min) return false;
      }
      if (filters.priceMax) {
        const max = parseInt(filters.priceMax, 10);
        if (item.priceVal > max) return false;
      }

      // 6. Sidebar Locations (if any are checked, match locationKey)
      const { Nairobi, Mombasa, Kisumu, Nakuru, Eldoret } = filters.locations;
      const isAnyLocationChecked = Nairobi || Mombasa || Kisumu || Nakuru || Eldoret;
      if (isAnyLocationChecked) {
        const key = item.locationKey as keyof typeof filters.locations;
        if (!filters.locations[key]) return false;
      }

      // 7. Seller Types (if any are checked, match sellerType)
      const { Individual, Shop } = filters.sellerTypes;
      const isAnySellerChecked = Individual || Shop;
      if (isAnySellerChecked) {
        const key = item.sellerType as keyof typeof filters.sellerTypes;
        if (!filters.sellerTypes[key]) return false;
      }

      return true;
    });
  }, [listings, searchQuery, searchLocation, activeCategory, filters]);

  // Sort filtered listings
  const sortedListings = useMemo(() => {
    const listCopy = [...filteredListings];
    if (sortBy === "relevant") {
      // Promoted first, then by ID desc (newest created)
      return listCopy.sort((a, b) => {
        if (a.promoted && !b.promoted) return -1;
        if (!a.promoted && b.promoted) return 1;
        return b.id.localeCompare(a.id);
      });
    }
    if (sortBy === "newest") {
      return listCopy.sort((a, b) => b.id.localeCompare(a.id));
    }
    if (sortBy === "price_asc") {
      return listCopy.sort((a, b) => a.priceVal - b.priceVal);
    }
    if (sortBy === "price_desc") {
      return listCopy.sort((a, b) => b.priceVal - a.priceVal);
    }
    return listCopy;
  }, [filteredListings, sortBy]);

  // Paginate listings
  const paginatedListings = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return sortedListings.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [sortedListings, currentPage]);

  const totalPages = Math.ceil(sortedListings.length / ITEMS_PER_PAGE);

  return (
    <>
      <h2 className="sr-only">Custom green-branded classifieds marketplace UI</h2>

      {/* Topbar Component */}
      <Topbar
        searchQuery={searchQuery}
        setSearchQuery={(q) => {
          setSearchQuery(q);
          setCurrentPage(1);
        }}
        searchLocation={searchLocation}
        setSearchLocation={(loc) => {
          setSearchLocation(loc);
          setCurrentPage(1);
        }}
        onPostClick={() => setIsPostModalOpen(true)}
      />

      {/* Categories Horizontal Menu */}
      <CategoryBar
        activeCategory={activeCategory}
        setActiveCategory={(cat) => {
          setActiveCategory(cat);
          setCurrentPage(1);
        }}
      />

      {/* Layout Content Grid */}
      <div className="layout">
        {/* Sidebar Filters */}
        <SidebarFilters filters={filters} setFilters={(f) => {
          setFilters(f);
          setCurrentPage(1);
        }} />

        {/* Main Content Area */}
        <div className="main">
          {/* Featured Boost Banner */}
          <div className="featured-banner">
            <i className="ti ti-star" aria-hidden="true"></i>
            <span>
              <strong>Top ads</strong> — featured listings get 10× more views{" "}
              <span className="promo-tag">BOOST</span>
            </span>
          </div>

          {/* Sort bar, result count, view toggle */}
          <SortBar
            totalResults={sortedListings.length}
            searchQuery={searchQuery}
            sortBy={sortBy}
            setSortBy={setSortBy}
            viewMode={viewMode}
            setViewMode={setViewMode}
          />

          {/* Listings Items Grid */}
          <ListingGrid
            listings={paginatedListings}
            likedIds={likedIds}
            onLikeToggle={handleLikeToggle}
            onListingClick={(item) => setSelectedListing(item)}
            viewMode={viewMode}
          />

          {/* Pagination Buttons */}
          {totalPages > 1 && (
            <div className="pagination">
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx + 1}
                  className={`page-btn ${currentPage === idx + 1 ? "active" : ""}`}
                  onClick={() => setCurrentPage(idx + 1)}
                >
                  {idx + 1}
                </button>
              ))}
              {currentPage < totalPages && (
                <button className="page-btn" onClick={() => setCurrentPage((p) => p + 1)}>
                  Next <i className="ti ti-arrow-right" aria-hidden="true"></i>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Post Ad Creation Modal */}
      <PostAdModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        onAddListing={handleAddListing}
      />

      {/* Ad Details Modal */}
      <ListingDetailModal
        listing={selectedListing}
        onClose={() => setSelectedListing(null)}
      />
    </>
  );
}

export default App;
