import React, { useState, useMemo, useEffect } from "react";
import { Topbar } from "./components/Topbar";
import { CategoryBar } from "./components/CategoryBar";
import { SidebarFilters } from "./components/SidebarFilters";
import { SortBar } from "./components/SortBar";
import { ListingGrid } from "./components/ListingGrid";
import { PostAdModal } from "./components/PostAdModal";
import { ListingDetailModal } from "./components/ListingDetailModal";
import { AdminDashboard } from "./components/AdminDashboard";
import { AdminLogin } from "./components/AdminLogin";
import { OrderPlacementModal } from "./components/OrderPlacementModal";
import { UserAuthModal } from "./components/UserAuthModal";
import { MyOrdersModal } from "./components/MyOrdersModal";
import { initialListings } from "./mockData";
import { API_URL, safeFetchJson } from "./config";
import type { Listing, FilterState, Order, Category } from "./types";

const ITEMS_PER_PAGE = 6;

function App() {
  // Navigation view state: "market" | "admin"
  const [view, setView] = useState<"market" | "admin">("market");

  // Admin authentication state
  const [token, setToken] = useState<string | null>(localStorage.getItem("admin_token"));

  // Regular user session states
  const [userToken, setUserToken] = useState<string | null>(localStorage.getItem("user_token"));
  const [userEmail, setUserEmail] = useState<string | null>(localStorage.getItem("user_email"));
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isMyOrdersOpen, setIsMyOrdersOpen] = useState(false);

  // Listings catalog states
  const [listings, setListings] = useState<Listing[]>(initialListings);
  const [backendListings, setBackendListings] = useState<Listing[]>([]);
  const [isBackendConnected, setIsBackendConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Orders states (cash-on-delivery)
  const [orders, setOrders] = useState<Order[]>([]);

  // Dynamic categories state from database
  const [dbCategories, setDbCategories] = useState<Category[]>([]);

  // Search parameters
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLocation, setSearchLocation] = useState("All");
  
  // Category state
  const [activeCategory, setActiveCategory] = useState("All");

  // Sidebar Filters
  const [filters, setFilters] = useState<FilterState>({
    conditions: {
      New: false,
      Used: false,
      Refurb: false,
    },
    priceMin: "",
    priceMax: "",
    locations: {
      Nairobi: false,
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

  // Likes
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);

  // Modals state
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  
  // Open Listing Detail Modal with URL query sync (?listing=id)
  const handleOpenListingDetail = (listing: Listing) => {
    setSelectedListing(listing);
    const url = new URL(window.location.href);
    url.searchParams.set("listing", listing.id);
    window.history.pushState({ listingId: listing.id }, "", url.toString());
  };

  // Close Listing Detail Modal and clear ?listing from URL
  const handleCloseListingDetail = () => {
    setSelectedListing(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("listing");
    url.searchParams.delete("item");
    url.searchParams.delete("product");
    const newPath = url.pathname + (url.search ? url.search : "");
    window.history.pushState({}, "", newPath);
  };

  // Order checkout flow modal states
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [orderTargetListing, setOrderTargetListing] = useState<Listing | null>(null);

  // Deep Link URL Listener on Initial Load and Browser Navigation (Back / Forward)
  useEffect(() => {
    const handleCheckUrlParam = async () => {
      const params = new URLSearchParams(window.location.search);
      const targetId = params.get("listing") || params.get("item") || params.get("product");
      if (!targetId) {
        return;
      }

      // 1. Check in currently loaded listings state
      const allAvailable = backendListings.length > 0 ? backendListings : listings;
      const found = allAvailable.find((l) => String(l.id) === String(targetId));
      if (found) {
        setSelectedListing(found);
        return;
      }

      // 2. Fetch directly from backend endpoint if not in active state/pagination
      try {
        const response = await fetch(`${API_URL}/api/listings/${targetId}`);
        if (response.ok) {
          const single = await safeFetchJson<Listing>(response);
          setSelectedListing(single);
        }
      } catch (err) {
        console.warn("Could not load product for ID from URL:", targetId, err);
      }
    };

    handleCheckUrlParam();

    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const targetId = params.get("listing") || params.get("item") || params.get("product");
      if (!targetId) {
        setSelectedListing(null);
      } else {
        handleCheckUrlParam();
      }
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [backendListings, listings]);

  // Recent activity logs state
  const [activities, setActivities] = useState<Array<{ color: string; text: string; time: string }>>([
    { color: "#1a7f4b", text: "<strong>AutoHub KE</strong> posted a new car ad", time: "2 min ago" },
    { color: "#e8441e", text: "Listing <strong>Fake iPhone 14</strong> was flagged by 3 users", time: "8 min ago" },
    { color: "#185fa5", text: "<strong>Jane W.</strong> upgraded to a featured ad", time: "22 min ago" },
    { color: "#1a7f4b", text: "<strong>PropDesk</strong> verified as a trusted seller", time: "1 hr ago" },
  ]);

  const addActivity = (text: string, color: string = "#1a7f4b") => {
    setActivities((prev) => [
      { color, text, time: "Just now" },
      ...prev.slice(0, 10),
    ]);
  };

  const handleLoginSuccess = (newToken: string, email: string = "admin@qualitybei.co.ke") => {
    localStorage.setItem("admin_token", newToken);
    localStorage.setItem("user_token", newToken);
    localStorage.setItem("user_email", email);
    setToken(newToken);
    setUserToken(newToken);
    setUserEmail(email);
    setView("admin");
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("user_token");
    localStorage.removeItem("user_email");
    setToken(null);
    setUserToken(null);
    setUserEmail(null);
    setView("market");
  };

  // Regular user sign in / sign out handlers with Admin redirect triggers
  const handleUserAuthSuccess = async (newToken: string, email: string) => {
    try {
      // 1. Fetch authenticated user profile to verify role
      const response = await fetch(`${API_URL}/api/auth/me`, {
        headers: {
          "Authorization": `Bearer ${newToken}`,
        },
      });

      if (response.ok) {
        const profile = await response.json();
        // 2. If the user role is admin, redirect to Admin view immediately
        if (profile.role === "admin") {
          handleLoginSuccess(newToken, email);
          addActivity(`Admin user <strong>${email.split("@")[0]}</strong> signed in (redirected to dashboard)`, "#1a7f4b");
          return;
        }
      }
    } catch (err) {
      console.error("Failed to check user profile role:", err);
    }

    // 3. Else, save customer token and continue
    localStorage.setItem("user_token", newToken);
    localStorage.setItem("user_email", email);
    setUserToken(newToken);
    setUserEmail(email);
    addActivity(`Customer <strong>${email.split("@")[0]}</strong> signed in`, "#2a78d6");
    
    // Proceed to open order placement if we had a pending checkout selection
    if (orderTargetListing) {
      setIsOrderModalOpen(true);
    }
  };

  const handleUserSignOut = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("user_token");
    localStorage.removeItem("user_email");
    setToken(null);
    setUserToken(null);
    setUserEmail(null);
    setView("market");
    addActivity("Logged out of session", "#64748b");
  };

  // Toggle body theme overrides on view changes
  useEffect(() => {
    if (view === "admin" && token) {
      document.body.classList.add("admin-theme");
    } else {
      document.body.classList.remove("admin-theme");
    }
  }, [view, token]);

  // Fetch Categories from Database
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_URL}/api/categories`);
        if (response.ok) {
          const data = await safeFetchJson<Category[]>(response);
          setDbCategories(data);
        }
      } catch (err) {
        console.warn("Failed to fetch categories from backend, running on local fallback:", err);
      }
    };
    fetchCategories();
  }, [view]);

  // Memoize storefront category names (active only)
  const storefrontCategoryNames = useMemo(() => {
    if (dbCategories.length > 0) {
      const activeNames = dbCategories
        .filter((cat) => cat.active)
        .map((cat) => cat.name);
      return ["All", ...activeNames];
    }
    return undefined;
  }, [dbCategories]);

  // Fetch Listings from Supabase Backend API (with fallback)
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
        const data = await safeFetchJson<Listing[]>(response);
        setBackendListings(data);
        setIsBackendConnected(true);
      } catch (err) {
        console.warn("Backend API is unreachable. Running on offline local fallback. Error:", err);
        setIsBackendConnected(false);
      } finally {
        setIsLoading(false);
      }
    };

    fetchListings();
  }, [searchQuery, searchLocation, activeCategory, filters, sortBy, view]);

  // Fetch Orders (Admin Only, requires Token)
  useEffect(() => {
    const fetchOrders = async () => {
      if (!token || view !== "admin") return;
      try {
        const response = await fetch(`${API_URL}/api/orders`, {
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });
        if (!response.ok) {
          throw new Error("Failed to fetch orders");
        }
        const data = await safeFetchJson<Order[]>(response);
        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Could not fetch orders list:", err);
      }
    };

    fetchOrders();
  }, [token, view]);

  // Place Cash-on-Delivery Order (Public route)
  const handlePlaceOrder = async (orderDetails: {
    customer_name: string;
    customer_phone: string;
    delivery_address: string;
    delivery_notes: string;
  }) => {
    if (!orderTargetListing) return;

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (userToken) {
        headers["Authorization"] = `Bearer ${userToken}`;
      }

      const response = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          listing_id: orderTargetListing.id,
          ...orderDetails,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || "Failed to submit checkout order.");
      }

      const createdOrder: Order = await response.json();
      
      // Update local state if admin is active or just logged in
      setOrders((prev) => [createdOrder, ...prev]);
      addActivity(
        `New order placed by <strong>${orderDetails.customer_name}</strong> for ${orderTargetListing.title}`,
        "#eda100"
      );
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  };

  // Update Order Status (Admin Only)
  const handleUpdateOrderStatus = async (orderId: number, nextStatus: string) => {
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/api/orders/${orderId}/status?status_val=${nextStatus}`, {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to update order status");
      }

      const updatedOrder: Order = await response.json();
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updatedOrder : o)));
      addActivity(
        `Order #${orderId} status set to <strong>${nextStatus}</strong>`,
        nextStatus === "Cancelled" ? "#c0350f" : "#1a7f4b"
      );
    } catch (err) {
      console.error("Could not update status:", err);
      alert("Failed to update status on server.");
    }
  };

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

  // Create Listing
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
          contact: newListing.contact || "",
          description: newListing.description,
          seller: "Admin User",
          status: "active",
          images: newListing.images || [],
        }),
      });

      if (!response.ok) {
        throw new Error("POST request failed");
      }

      const created: Listing = await response.json();
      
      setBackendListings((prev) => [created, ...prev]);
      setListings((prev) => [created, ...prev]);
      setIsBackendConnected(true);
      addActivity(`Listing <strong>"${created.title}"</strong> created successfully`, "#1a7f4b");
    } catch (err) {
      console.warn("Could not POST to backend. Saving listing locally as fallback. Error:", err);
      setListings((prev) => [newListing, ...prev]);
      setIsBackendConnected(false);
      addActivity(`Listing <strong>"${newListing.title}"</strong> created (local fallback)`, "#185fa5");
    }
    
    setCurrentPage(1);
  };

  // Edit Listing Details (Admin Only)
  const handleEditListing = async (updatedListing: Listing) => {
    try {
      const response = await fetch(`${API_URL}/api/listings/${updatedListing.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          emoji: updatedListing.emoji,
          title: updatedListing.title,
          price: updatedListing.price,
          priceVal: updatedListing.priceVal,
          loc: updatedListing.loc,
          locationKey: updatedListing.locationKey,
          badge: updatedListing.badge,
          promoted: updatedListing.promoted,
          category: updatedListing.category,
          sellerType: updatedListing.sellerType,
          contact: updatedListing.contact || "",
          description: updatedListing.description,
          status: updatedListing.status,
          images: updatedListing.images || [],
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to edit listing details");
      }

      const updated: Listing = await response.json();
      setBackendListings((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
      setListings((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
      addActivity(`Listing <strong>"${updated.title}"</strong> updated successfully`, "#1a7f4b");
    } catch (err) {
      console.warn("Could not edit listing on backend, saving locally. Error:", err);
      setListings((prev) => prev.map((l) => (l.id === updatedListing.id ? updatedListing : l)));
      addActivity(`Listing <strong>"${updatedListing.title}"</strong> updated (local)`, "#185fa5");
    }
  };

  // Delete Listing (Admin Only, passes Token)
  const handleDeleteListing = async (id: string) => {
    const listingToDelete = (isBackendConnected ? backendListings : listings).find(l => l.id === id);
    const titleText = listingToDelete ? listingToDelete.title : "item";

    try {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const response = await fetch(`${API_URL}/api/listings/${id}`, {
        method: "DELETE",
        headers,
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

  // Rename Category callback
  const handleRenameCategory = (oldName: string, newName: string) => {
    setBackendListings((prev) =>
      prev.map((l) => (l.category === oldName ? { ...l, category: newName } : l))
    );
    setListings((prev) =>
      prev.map((l) => (l.category === oldName ? { ...l, category: newName } : l))
    );
  };

  // Update Status (Admin Only, passes Token)
  const handleUpdateStatus = async (id: string, newStatus: string) => {
    const listingToUpdate = (isBackendConnected ? backendListings : listings).find(l => l.id === id);
    const titleText = listingToUpdate ? listingToUpdate.title : "item";

    try {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const response = await fetch(`${API_URL}/api/listings/${id}/status?status_val=${newStatus}`, {
        method: "PUT",
        headers,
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
      if (view === "market" && item.status && item.status !== "active") {
        return false;
      }

      // Search Query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesDesc = item.description?.toLowerCase().includes(query) || false;
        if (!matchesTitle && !matchesDesc) return false;
      }

      // Search Topbar Location
      if (searchLocation !== "All") {
        if (item.locationKey !== searchLocation) return false;
      }

      // Category Bar
      if (activeCategory !== "All") {
        if (item.category !== activeCategory) return false;
      }

      // Condition Checkboxes
      const { New, Used, Refurb } = filters.conditions;
      const isAnyConditionChecked = New || Used || Refurb;
      if (isAnyConditionChecked) {
        if (item.badge === "New" && !New) return false;
        if (item.badge === "Used" && !Used) return false;
        if (item.badge === "Refurb" && !Refurb) return false;
      }

      // Price Min/Max Range
      if (filters.priceMin) {
        const min = parseInt(filters.priceMin, 10);
        if (item.priceVal < min) return false;
      }
      if (filters.priceMax) {
        const max = parseInt(filters.priceMax, 10);
        if (item.priceVal > max) return false;
      }

      // Sidebar Locations
      const { Nairobi, Mombasa, Kisumu, Nakuru, Eldoret } = filters.locations;
      const isAnyLocationChecked = Nairobi || Mombasa || Kisumu || Nakuru || Eldoret;
      if (isAnyLocationChecked) {
        const key = item.locationKey as keyof typeof filters.locations;
        if (!filters.locations[key]) return false;
      }

      // Seller Types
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

  // Select appropriate listing catalog
  const activeListings = isBackendConnected ? backendListings : sortedListings;

  // Paginate listings
  const paginatedListings = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return activeListings.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [activeListings, currentPage]);

  const totalResults = activeListings.length;
  const totalPages = Math.ceil(totalResults / ITEMS_PER_PAGE);

  // Render Admin Authentication Screen if requested and token is not set
  if (view === "admin" && !token) {
    return (
      <AdminLogin
        onLoginSuccess={handleLoginSuccess}
        onBackToMarket={() => setView("market")}
      />
    );
  }

  // Render Admin Dashboard View
  if (view === "admin" && token) {
    return (
      <AdminDashboard
        listings={activeListings}
        onDeleteListing={handleDeleteListing}
        onUpdateStatus={handleUpdateStatus}
        onBackToMarket={() => setView("market")}
        activities={activities}
        token={token}
        onLogout={handleLogout}
        orders={orders}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onAddListing={handleAddListing}
        onEditListing={handleEditListing}
        onRenameCategory={handleRenameCategory}
      />
    );
  }

  // Render Public Marketplace View
  return (
    <>
      <h2 className="sr-only">QualityBei - Online Classifieds Marketplace UI</h2>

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
        userEmail={userEmail}
        onSignInClick={() => setIsAuthModalOpen(true)}
        onSignOutClick={handleUserSignOut}
        onMyOrdersClick={() => setIsMyOrdersOpen(true)}
        isAdmin={!!token}
        onAdminPanelClick={() => setView("admin")}
      />

      {/* Categories Horizontal Menu */}
      <CategoryBar
        activeCategory={activeCategory}
        setActiveCategory={(cat) => {
          setActiveCategory(cat);
          setCurrentPage(1);
        }}
        categories={storefrontCategoryNames}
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
              onListingClick={handleOpenListingDetail}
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
        onClose={handleCloseListingDetail}
        onPlaceOrderClick={(item) => {
          handleCloseListingDetail(); // close detail modal and sync URL
          setOrderTargetListing(item);
          if (!userToken) {
            setIsAuthModalOpen(true);
          } else {
            setIsOrderModalOpen(true);
          }
        }}
      />

      {/* Cash on Delivery Order placement modal */}
      <OrderPlacementModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        listing={orderTargetListing}
        onSubmitOrder={handlePlaceOrder}
      />

      {/* Regular User Authentication Modal */}
      <UserAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleUserAuthSuccess}
      />

      {/* Logged in User Orders List Modal */}
      <MyOrdersModal
        isOpen={isMyOrdersOpen}
        onClose={() => setIsMyOrdersOpen(false)}
        userToken={userToken}
      />
    </>
  );
}

export default App;
