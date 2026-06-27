import React, { useState, useMemo, useEffect } from "react";
import { Topbar } from "./components/Topbar";
import { CategoryBar } from "./components/CategoryBar";
import { SidebarFilters } from "./components/SidebarFilters";
import { SortBar } from "./components/SortBar";
import { ListingGrid } from "./components/ListingGrid";
import { PostAdModal } from "./components/PostAdModal";
import { ListingDetailModal } from "./components/ListingDetailModal";
import { AdminDashboard } from "./components/AdminDashboard";
import { initialListings } from "./mockData";
import type { Listing, FilterState } from "./types";

const ITEMS_PER_PAGE = 6;
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function App() {
  // Navigation view state: "market" | "admin"
  const [view, setView] = useState<"market" | "admin">("market");

  // Local listings fallback state (initialized with mock data)
  const [listings, setListings] = useState<Listing[]>(initialListings);
  
  // Backend listings state
  const [backendListings, setBackendListings] = useState<Listing[]>([]);
  const [isBackendConnected, setIsBackendConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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

  // Recent activity logs state for Jiji Dashboard
  const [activities, setActivities] = useState<Array<{ color: string; text: string; time: string }>>([
    { color: "#1a7f4b", text: "<strong>AutoHub KE</strong> posted a new car listing", time: "2 min ago" },
    { color: "#e8441e", text: "Listing <strong>Fake iPhone 14</strong> was flagged by 3 users", time: "8 min ago" },
    { color: "#185fa5", text: "<strong>Jane W.</strong> upgraded to a featured ad", time: "22 min ago" },
    { color: "#1a7f4b", text: "<strong>PropDesk</strong> verified as a trusted seller", time: "1 hr ago" },
  ]);

  const addActivity = (text: string, color: string = "#1a7f4b") => {
    setActivities((prev) => [
      { color, text, time: "Just now" },
      ...prev.slice(0, 10), // Keep log small
    ]);
  };

  // Toggle admin stylesheet configurations on view change
  useEffect(() => {
    if (view === "admin") {
      document.body.classList.add("admin-theme");
    } else {
      document.body.classList.remove("admin-theme");
    }
  }, [view]);

  // 2. Fetch Listings from Backend API (with fallback)
  useEffect(() => {
    const fetchListings = async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams();
        
        // Pass view type (admin sees all listings; public storefront only sees active ones)
        params.append("status_filter", view === "admin" ? "all" : "active");
        
        if (searchQuery.trim()) params.append("q", searchQuery);
        if (searchLocation !== "All") params.append("search_loc", searchLocation);
        if (activeCategory !== "All") params.append("category", activeCategory);
        if (sortBy) params.append("sort_by", sortBy);
        
        // Append active conditions
        Object.entries(filters.conditions).forEach(([cond, checked]) => {
          if (checked) params.append("condition", cond);
        });
        
        // Append active locations
        Object.entries(filters.locations).forEach(([loc, checked]) => {
          if (checked) params.append("location", loc);
        });
        
        // Append active seller types
        Object.entries(filters.sellerTypes).forEach(([type, checked]) => {
          if (checked) params.append("seller_type", type);
        });
        
        if (filters.priceMin) params.append("min_price", filters.priceMin);
        if (filters.priceMax) params.append("max_price", filters.priceMax);

        const response = await fetch(`${API_URL}/api/listings?${params.toString()}`);
        if (!response.ok) {
          throw new Error("HTTP error " + response.status);
        }
        const data = await response.json();
        setBackendListings(data);
        setIsBackendConnected(true);
      } catch (err) {
        console.warn("Backend API is unreachable. Falling back to client-side search/filtering. Error:", err);
        setIsBackendConnected(false);
      } finally {
        setIsLoading(false);
      }
    };

    fetchListings();
  }, [searchQuery, searchLocation, activeCategory, filters, sortBy, view]);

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

  // Add new listing (POSTs to backend first, with local fallback)
  const handleAddListing = async (newListing: Listing) => {
    try {
      const response = await fetch(`${API_URL}/api/listings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          emoji: newListing.emoji,
          title: newListing.title,
          price: newListing.price,
          priceVal: newListing.priceVal,
          loc: newListing.loc,
          locationKey: newListing.locationKey,
          badge: newListing.badge,
          promoted: newListing.promoted,
          category: newListing.category,
          sellerType: newListing.sellerType,
          description: newListing.description,
          seller: "Admin User",
          status: "active",
        }),
      });

      if (!response.ok) {
        throw new Error("POST request failed");
      }

      const created: Listing = await response.json();
      
      // Update states
      setBackendListings((prev) => [created, ...prev]);
      setListings((prev) => [created, ...prev]);
      setIsBackendConnected(true);
      addActivity(`Listing <strong>"${created.title}"</strong> created successfully`, "#1a7f4b");
    } catch (err) {
      console.warn("Could not POST to backend. Saving listing locally as fallback. Error:", err);
      // Fallback: save to client state
      setListings((prev) => [newListing, ...prev]);
      setIsBackendConnected(false);
      addActivity(`Listing <strong>"${newListing.title}"</strong> created (local fallback)`, "#185fa5");
    }
    
    // Reset page to 1
    setCurrentPage(1);
  };

  // Delete listing callback for Admin dashboard (DELETE with local fallback)
  const handleDeleteListing = async (id: string) => {
    const listingToDelete = (isBackendConnected ? backendListings : listings).find(l => l.id === id);
    const titleText = listingToDelete ? listingToDelete.title : "item";

    try {
      const response = await fetch(`${API_URL}/api/listings/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("DELETE request failed");
      }

      setBackendListings((prev) => prev.filter(l => l.id !== id));
      setListings((prev) => prev.filter(l => l.id !== id));
      setIsBackendConnected(true);
      addActivity(`Listing <strong>"${titleText}"</strong> deleted permanently`, "#c0350f");
    } catch (err) {
      console.warn("Could not delete from backend. Deleting locally. Error:", err);
      setListings((prev) => prev.filter(l => l.id !== id));
      setIsBackendConnected(false);
      addActivity(`Listing <strong>"${titleText}"</strong> deleted (local fallback)`, "#c0350f");
    }
  };

  // Update listing status callback (PUT with local fallback)
  const handleUpdateStatus = async (id: string, newStatus: string) => {
    const listingToUpdate = (isBackendConnected ? backendListings : listings).find(l => l.id === id);
    const titleText = listingToUpdate ? listingToUpdate.title : "item";

    try {
      const response = await fetch(`${API_URL}/api/listings/${id}/status?status_val=${newStatus}`, {
        method: "PUT",
      });

      if (!response.ok) {
        throw new Error("PUT request failed");
      }

      const updatedListing: Listing = await response.json();
      
      const updateMapper = (list: Listing[]) => list.map(l => l.id === id ? updatedListing : l);
      
      setBackendListings(updateMapper);
      setListings(updateMapper);
      setIsBackendConnected(true);
      addActivity(
        `Listing <strong>"${titleText}"</strong> status set to <strong>${newStatus}</strong>`,
        newStatus === "flagged" ? "#e8441e" : "#2a78d6"
      );
    } catch (err) {
      console.warn("Could not update status on backend. Updating locally. Error:", err);
      
      const localUpdateMapper = (list: Listing[]) => list.map(l => {
        if (l.id === id) {
          return { ...l, status: newStatus } as Listing;
        }
        return l;
      });

      setListings(localUpdateMapper);
      setIsBackendConnected(false);
      addActivity(
        `Listing <strong>"${titleText}"</strong> status set to <strong>${newStatus}</strong> (local fallback)`,
        newStatus === "flagged" ? "#e8441e" : "#2a78d6"
      );
    }
  };

  // ---- Client-side Filter Fallback Logic ----
  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      // In market storefront view, hide listings that are not "active"
      if (view === "market" && item.status && item.status !== "active") {
        return false;
      }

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
  }, [listings, searchQuery, searchLocation, activeCategory, filters, view]);

  // Sort filtered listings (Fallback)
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

  // ---- End Fallback Logic ----

  // Select appropriate listing catalog (Backend if connected, otherwise local filtered/sorted)
  const activeListings = isBackendConnected ? backendListings : sortedListings;

  // Paginate listings
  const paginatedListings = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return activeListings.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [activeListings, currentPage]);

  const totalResults = activeListings.length;
  const totalPages = Math.ceil(totalResults / ITEMS_PER_PAGE);

  // Render Admin Dashboard View
  if (view === "admin") {
    return (
      <AdminDashboard
        listings={activeListings}
        onDeleteListing={handleDeleteListing}
        onUpdateStatus={handleUpdateStatus}
        onBackToMarket={() => setView("market")}
        activities={activities}
      />
    );
  }

  // Render Public Marketplace View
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
        onAdminClick={() => setView("admin")}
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
            totalResults={totalResults}
            searchQuery={searchQuery}
            sortBy={sortBy}
            setSortBy={setSortBy}
            viewMode={viewMode}
            setViewMode={setViewMode}
          />

          {/* Render spinner during backend loading */}
          {isLoading ? (
            <div style={{ textAlign: "center", padding: "40px", color: "var(--brand)" }}>
              <i className="ti ti-loader-quarter ti-spin" style={{ fontSize: "36px", display: "inline-block", animation: "spin 1s linear infinite" }}></i>
              <p style={{ fontSize: "13px", marginTop: "10px", color: "var(--text-secondary)" }}>Updating listings...</p>
              <style>{`
                @keyframes spin {
                  0% { transform: rotate(0deg); }
                  100% { transform: rotate(360deg); }
                }
              `}</style>
            </div>
          ) : (
            /* Listings Items Grid */
            <ListingGrid
              listings={paginatedListings}
              likedIds={likedIds}
              onLikeToggle={handleLikeToggle}
              onListingClick={(item) => setSelectedListing(item)}
              viewMode={viewMode}
            />
          )}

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
