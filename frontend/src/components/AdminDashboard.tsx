import React, { useState, useMemo, useEffect } from "react";
import type { Listing, Order, Category } from "../types";
import { PostAdModal } from "./PostAdModal";

interface AdminDashboardProps {
  listings: Listing[];
  onDeleteListing: (id: string) => void;
  onUpdateStatus: (id: string, status: string) => void;
  onBackToMarket: () => void;
  activities: Array<{ color: string; text: string; time: string }>;
  token: string;
  onLogout: () => void;
  orders: Order[];
  onUpdateOrderStatus: (id: number, status: string) => void;
  onAddListing: (newListing: Listing) => Promise<void>;
  onEditListing: (updatedListing: Listing) => Promise<void>;
  onRenameCategory: (oldName: string, newName: string) => void;
}

import { API_URL } from "../config";



interface MockReport {
  id: string;
  listingId: string;
  title: string;
  seller: string;
  reason: string;
  reportedBy: string;
  time: string;
}



export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  listings,
  onDeleteListing,
  onUpdateStatus,
  onBackToMarket,
  activities,
  token,
  onLogout,
  orders,
  onUpdateOrderStatus,
  onAddListing,
  onEditListing,
  onRenameCategory,
}) => {
  const [adminSearch, setAdminSearch] = useState("");
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAddListingModalOpen, setIsAddListingModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<Listing | null>(null);

  // Category creation states
  const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryEmoji, setNewCategoryEmoji] = useState("🏷️");
  const [addCategoryError, setAddCategoryError] = useState("");
  const [isSubmittingCategory, setIsSubmittingCategory] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // ---- Mock States (Local admin controls) ----
  
  // 1. Users
  const [users, setUsers] = useState<any[]>([]);

  // 2. Mock Reports
  const [reports, setReports] = useState<MockReport[]>([
    { id: "r1", listingId: "2", title: "iPhone 15 128GB Blue", seller: "Kilimani, NBI", reason: "Suspected fake item/scam description", reportedBy: "user_890", time: "15 min ago" },
    { id: "r2", listingId: "5", title: "iPhone 15 128GB Pink", seller: "Thika, NBI", reason: "Inaccurate pricing listed", reportedBy: "user_744", time: "2 hrs ago" },
    { id: "r3", listingId: "14", title: "Mazda Demio 2018", seller: "Nakuru", reason: "Duplicate posting reported by another dealer", reportedBy: "user_099", time: "1 day ago" },
  ]);

  // 3. Categories Management
  const [categories, setCategories] = useState<Category[]>([
    { name: "Phones & Tablets", emoji: "📱", active: true },
    { name: "Electronics", emoji: "💻", active: true },
    { name: "Cars", emoji: "🚗", active: true },
    { name: "Property", emoji: "🏠", active: true },
    { name: "Furniture", emoji: "🛋️", active: true },
    { name: "Fashion", emoji: "👕", active: true },
    { name: "Jobs", emoji: "💼", active: true },
    { name: "Services", emoji: "🛠️", active: true },
    { name: "Agriculture", emoji: "🌾", active: true },
  ]);

  // Load categories from database API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_URL}/api/categories`);
        if (response.ok) {
          const data = await response.json();
          setCategories(data);
        }
      } catch (err) {
        console.error("Failed to load admin categories:", err);
      }
    };
    fetchCategories();
  }, []);

  // Fetch real users from backend API
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch(`${API_URL}/api/auth/users`, {
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });
        if (response.ok) {
          const data = await response.json();
          const mappedUsers = data.map((u: any) => ({
            id: u.id.toString(),
            name: u.email,
            role: u.role === "admin" ? "System Administrator" : "Regular customer",
            joined: new Date(u.created_at).toLocaleDateString(),
            listingsCount: listings.filter((l: any) => l.seller.toLowerCase() === u.email.toLowerCase() || l.seller.toLowerCase().startsWith(u.email.split("@")[0].toLowerCase())).length,
            status: u.status === "active" ? "Active" : "Suspended"
          }));
          setUsers(mappedUsers);
        }
      } catch (err) {
        console.error("Failed to load backend users:", err);
      }
    };
    fetchUsers();
  }, [listings, token]);

  // 4. System Settings
  const [settings, setSettings] = useState({
    siteName: "QualityBei",
    supportEmail: "support@qualitybei.co.ke",
    allowPostings: true,
    maintenanceMode: false,
    maxPriceLimit: "10000000",
  });

  const [settingsSavedMsg, setSettingsSavedMsg] = useState(false);

  // ---- End Mock States ----

  // Calculate stats dynamically
  const stats = useMemo(() => {
    const total = listings.length;
    const active = listings.filter((l) => l.status === "active" || !l.status).length;
    const pending = listings.filter((l) => l.status === "pending").length;
    const flagged = listings.filter((l) => l.status === "flagged").length;
    const totalValNum = listings.reduce((sum, item) => sum + item.priceVal, 0);
    
    let formattedVal = "KSh 0";
    if (totalValNum >= 1000000) {
      formattedVal = `KSh ${(totalValNum / 1000000).toFixed(1)}M`;
    } else {
      formattedVal = `KSh ${totalValNum.toLocaleString()}`;
    }

    return { total, active, pending, flagged, totalValue: formattedVal };
  }, [listings]);

  // Filter listings based on search in dashboard
  const searchedListings = useMemo(() => {
    if (!adminSearch.trim()) return listings;
    const q = adminSearch.toLowerCase();
    return listings.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.seller?.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q) ||
        l.loc.toLowerCase().includes(q)
    );
  }, [listings, adminSearch]);

  // Filtered Users
  const searchedUsers = useMemo(() => {
    if (!adminSearch.trim()) return users;
    const q = adminSearch.toLowerCase();
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.role.toLowerCase().includes(q)
    );
  }, [users, adminSearch]);

  // Filtered Categories
  const searchedCategories = useMemo(() => {
    if (!adminSearch.trim()) return categories;
    const q = adminSearch.toLowerCase();
    return categories.filter((c) => c.name.toLowerCase().includes(q));
  }, [categories, adminSearch]);

  // Filtered Orders
  const searchedOrders = useMemo(() => {
    const safe = Array.isArray(orders) ? orders : [];
    if (!adminSearch.trim()) return safe;
    const q = adminSearch.toLowerCase();
    return safe.filter(
      (o) =>
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_phone.toLowerCase().includes(q) ||
        o.delivery_address.toLowerCase().includes(q) ||
        o.listing_id.toLowerCase().includes(q)
    );
  }, [orders, adminSearch]);

  // Category distribution counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    listings.forEach((l) => {
      counts[l.category] = (counts[l.category] || 0) + 1;
    });
    
    const total = listings.length || 1;
    return Object.entries(counts).map(([cat, val]) => ({
      name: cat,
      count: val,
      percentage: Math.round((val / total) * 100),
    })).sort((a, b) => b.count - a.count);
  }, [listings]);

  // Status pills class map
  const pillClasses: Record<string, string> = {
    active: "admin-pill-active",
    pending: "admin-pill-pending",
    flagged: "admin-pill-flagged",
    removed: "admin-pill-removed",
  };

  const orderPillClasses: Record<string, string> = {
    Pending: "admin-pill-pending",
    Dispatched: "admin-pill-active",
    Delivered: "admin-pill-active",
    Cancelled: "admin-pill-removed",
  };

  // Toggle user status
  const toggleUserStatus = async (userId: string) => {
    const targetUser = users.find((u) => u.id === userId);
    if (!targetUser) return;
    
    const nextStatus = targetUser.status === "Active" ? "Suspended" : "Active";
    
    // Optimistic toggle
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u))
    );

    try {
      const response = await fetch(`${API_URL}/api/auth/users/${userId}/toggle`, {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || "Failed to update account status");
      }
    } catch (err: any) {
      alert(err.message || "Failed to update account status");
      // Revert toggle
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, status: targetUser.status } : u))
      );
    }
  };

  // Toggle Category
  const toggleCategoryStatus = async (catName: string) => {
    // Optimistically toggle state in UI
    setCategories((prev) =>
      prev.map((c) => (c.name === catName ? { ...c, active: !c.active } : c))
    );

    try {
      const response = await fetch(`${API_URL}/api/categories/${encodeURIComponent(catName)}/toggle`, {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        throw new Error("Failed to toggle category on backend");
      }
    } catch (err) {
      console.error("Failed to toggle category active status:", err);
      // Revert UI toggle on error
      setCategories((prev) =>
        prev.map((c) => (c.name === catName ? { ...c, active: !c.active } : c))
      );
    }
  };

  // Save Category Handler (Add / Edit)
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) {
      setAddCategoryError("Category name is required");
      return;
    }
    if (!newCategoryEmoji.trim()) {
      setAddCategoryError("Category emoji is required");
      return;
    }
    setIsSubmittingCategory(true);
    setAddCategoryError("");
    try {
      const isEditing = !!editingCategory;
      const url = isEditing 
        ? `${API_URL}/api/categories/${encodeURIComponent(editingCategory!.name)}`
        : `${API_URL}/api/categories`;
      
      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newCategoryName.trim(),
          emoji: newCategoryEmoji.trim(),
          active: isEditing ? editingCategory!.active : true
        }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `Failed to ${isEditing ? "edit" : "add"} category`);
      }
      const savedCat = await response.json();
      if (isEditing) {
        setCategories((prev) =>
          prev.map((c) => (c.name === editingCategory!.name ? savedCat : c))
        );
        if (editingCategory!.name !== savedCat.name) {
          onRenameCategory(editingCategory!.name, savedCat.name);
        }
      } else {
        setCategories((prev) => [...prev, savedCat]);
      }
      setNewCategoryName("");
      setNewCategoryEmoji("🏷️");
      setEditingCategory(null);
      setIsAddCategoryModalOpen(false);
    } catch (err: any) {
      console.error(err);
      setAddCategoryError(err.message || "Failed to save category");
    } finally {
      setIsSubmittingCategory(false);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSavedMsg(true);
    setTimeout(() => setSettingsSavedMsg(false), 3000);
  };

  // Render Sub-Views based on activeTab
  const renderTabContent = () => {
    switch (activeTab) {
      
      // 1. DASHBOARD OVERVIEW
      case "Dashboard":
        return (
          <>
            {/* Metrics Widget Grid */}
            <div className="admin-metrics">
              <div className="admin-metric-card" style={{ cursor: "pointer" }} onClick={() => setActiveTab("Listings")}>
                <div className="admin-mc-label">
                  Total listings <i className="ti ti-list" aria-hidden="true"></i>
                </div>
                <div className="admin-mc-value">{stats.total}</div>
                <div className="admin-mc-delta admin-delta-up">
                  <i className="ti ti-arrow-right" aria-hidden="true"></i> Manage catalog
                </div>
              </div>
              
              <div className="admin-metric-card" style={{ cursor: "pointer" }} onClick={() => setActiveTab("Orders")}>
                <div className="admin-mc-label">
                  Placed Orders <i className="ti ti-shopping-cart" aria-hidden="true"></i>
                </div>
                <div className="admin-mc-value">{(orders || []).length}</div>
                <div className="admin-mc-delta admin-delta-up" style={{ color: "#047857" }}>
                  <i className="ti ti-arrow-right" aria-hidden="true"></i> Dispatch dashboard
                </div>
              </div>

              <div className="admin-metric-card">
                <div className="admin-mc-label">
                  Inventory Value <i className="ti ti-coin" aria-hidden="true"></i>
                </div>
                <div className="admin-mc-value">{stats.totalValue}</div>
                <div className="admin-mc-delta admin-delta-up">
                  <i className="ti ti-trending-up" aria-hidden="true"></i> Cumulative price sums
                </div>
              </div>

              <div 
                className="admin-metric-card" 
                style={{ 
                  borderColor: stats.flagged > 0 ? "#ef4444" : "var(--border)",
                  cursor: "pointer" 
                }} 
                onClick={() => setActiveTab("Reports")}
              >
                <div className="admin-mc-label">
                  Flagged listings <i className="ti ti-flag" aria-hidden="true"></i>
                </div>
                <div className="admin-mc-value" style={{ color: stats.flagged > 0 ? "#ef4444" : "inherit" }}>
                  {stats.flagged}
                </div>
                <div className="admin-mc-delta admin-delta-dn">
                  <i className="ti ti-alert-triangle" aria-hidden="true"></i> {reports.length} reports logged
                </div>
              </div>
            </div>

            {/* Charts Row */}
            <div className="admin-row2">
              <div className="admin-card">
                <div className="admin-card-head">
                  <span className="admin-card-title">New listings (last 7 days)</span>
                </div>
                <div className="admin-chart-wrap">
                  {[
                    { label: "Mon", val: 31 },
                    { label: "Tue", val: 48 },
                    { label: "Wed", val: 39 },
                    { label: "Thu", val: 62 },
                    { label: "Fri", val: 54 },
                    { label: "Sat", val: 71 },
                    { label: "Sun", val: 43 },
                  ].map((item) => (
                    <div key={item.label} className="admin-chart-bar-container">
                      <div
                        className="admin-chart-bar"
                        style={{ height: `${item.val}%` }}
                        data-value={`${item.val * 10} ads`}
                      ></div>
                      <span className="admin-chart-label">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-card">
                <div className="admin-card-head">
                  <span className="admin-card-title">Listings by category</span>
                </div>
                <div className="admin-chart-wrap" style={{ height: "180px" }}>
                  <div className="admin-chart-donut-container">
                    <svg width="120" height="120" viewBox="0 0 42 42" style={{ transform: "rotate(-90deg)" }}>
                      <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#e2e8f0" strokeWidth="6"></circle>
                      <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#e8441e" strokeWidth="6" strokeDasharray="40 60" strokeDashoffset="0"></circle>
                      <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#2a78d6" strokeWidth="6" strokeDasharray="25 75" strokeDashoffset="-40"></circle>
                      <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#1baf7a" strokeWidth="6" strokeDasharray="18 82" strokeDashoffset="-65"></circle>
                      <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#eda100" strokeWidth="6" strokeDasharray="17 83" strokeDashoffset="-83"></circle>
                    </svg>

                    <div className="admin-chart-legend">
                      {categoryCounts.slice(0, 4).map((cat, idx) => {
                        const colors = ["#e8441e", "#2a78d6", "#1baf7a", "#eda100"];
                        return (
                          <div key={cat.name} className="admin-legend-item">
                            <span className="admin-legend-color" style={{ backgroundColor: colors[idx] || "#c3c2b7" }}></span>
                            <strong>{cat.percentage}%</strong> {cat.name}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Listings Table */}
            <div className="admin-card" style={{ marginBottom: "20px" }}>
              <div className="admin-card-head">
                <span className="admin-card-title">Recent listings</span>
                <span className="admin-card-action" onClick={() => setActiveTab("Listings")}>View all ↗</span>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Seller</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Location</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listings.slice(0, 5).map((listing) => (
                      <tr key={listing.id}>
                        <td style={{ fontWeight: 500 }} title={listing.title}>
                          <span style={{ marginRight: "6px" }}>{listing.emoji}</span>
                          {listing.title.substring(0, 36)}{listing.title.length > 36 ? "..." : ""}
                        </td>
                        <td>
                          <div className="admin-td-user">
                            <span className="admin-avatar-sm">{(listing.seller || "AD").slice(0, 2).toUpperCase()}</span>
                            {listing.seller || "Admin User"}
                          </div>
                        </td>
                        <td>{listing.category}</td>
                        <td style={{ fontWeight: 600, color: "var(--brand-dark)" }}>{listing.price}</td>
                        <td>{listing.loc}</td>
                        <td>
                          <span className={`admin-status-pill ${pillClasses[listing.status || "active"]}`}>
                            {listing.status || "active"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Activity & Sellers */}
            <div className="admin-row2">
              <div className="admin-card">
                <div className="admin-card-head">
                  <span className="admin-card-title">Recent activity feed</span>
                </div>
                <ul className="admin-activity-list">
                  {activities.slice(0, 4).map((act, idx) => (
                    <li key={idx} className="admin-activity-item">
                      <span className="admin-act-dot" style={{ backgroundColor: act.color }}></span>
                      <div>
                        <div className="admin-act-text" dangerouslySetInnerHTML={{ __html: act.text }}></div>
                        <div className="admin-act-time">{act.time}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="admin-card">
                <div className="admin-card-head">
                  <span className="admin-card-title">Top sellers this week</span>
                </div>
                <table style={{ width: "100%", fontSize: "12px", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ borderBottom: "0.5px solid var(--border)" }}>
                      <th style={{ padding: "6px 0", color: "var(--text-muted)", fontWeight: 500, textAlign: "left" }}>Seller</th>
                      <th style={{ padding: "6px 0", color: "var(--text-muted)", fontWeight: 500, textAlign: "right" }}>Ads</th>
                      <th style={{ padding: "6px 0", color: "var(--text-muted)", fontWeight: 500, textAlign: "right" }}>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { name: "AutoHub KE", ads: 14, rev: "KSh 320K" },
                      { name: "ElectroMart", ads: 9, rev: "KSh 185K" },
                      { name: "PropDesk", ads: 6, rev: "KSh 290K" },
                      { name: "TechResale", ads: 5, rev: "KSh 110K" },
                      { name: "James M.", ads: 4, rev: "KSh 95K" },
                    ].map((s, i) => (
                      <tr key={s.name} style={{ borderBottom: i === 4 ? "none" : "0.5px solid var(--border)" }}>
                        <td style={{ padding: "8px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                          <span style={{ fontSize: "11px", color: "var(--text-muted)", minWidth: "12px" }}>{i + 1}</span>
                          <span className="admin-avatar-sm" style={{ margin: 0 }}>{s.name.substring(0, 2).toUpperCase()}</span>
                          {s.name}
                        </td>
                        <td style={{ padding: "8px 0", textAlign: "right", color: "var(--text-secondary)" }}>{s.ads}</td>
                        <td style={{ padding: "8px 0", textAlign: "right", color: "#166534", fontWeight: 600 }}>{s.rev}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        );

      // 2. LISTINGS TAB
      case "Listings":
        return (
          <div className="admin-card">
            <div className="admin-card-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="admin-card-title">Manage Listings Catalog ({searchedListings.length})</span>
              <button
                className="btn btn-brand"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "8px 16px",
                  fontSize: "12px",
                  fontWeight: 600,
                  backgroundColor: "var(--brand)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                }}
                onClick={() => setIsAddListingModalOpen(true)}
              >
                <i className="ti ti-plus" aria-hidden="true"></i> Add New Listing
              </button>
            </div>
            
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Seller</th>
                    <th>Contact</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {searchedListings.map((listing) => (
                    <tr key={listing.id}>
                      <td style={{ fontWeight: 500 }}>
                        <span style={{ marginRight: "6px" }}>{listing.emoji}</span>
                        {listing.title}
                      </td>
                      <td>
                        <div className="admin-td-user">
                          <span className="admin-avatar-sm">{(listing.seller || "AD").slice(0, 2).toUpperCase()}</span>
                          {listing.seller || "Admin User"}
                        </div>
                      </td>
                      <td>
                        {listing.contact ? (
                          <span style={{ fontSize: "12px", color: "var(--brand)", fontWeight: 600 }}>
                            {listing.contact}
                          </span>
                        ) : (
                          <span style={{ color: "var(--text-muted)", fontSize: "11px" }}>None</span>
                        )}
                      </td>
                      <td>{listing.category}</td>
                      <td style={{ fontWeight: 600, color: "var(--brand-dark)" }}>{listing.price}</td>
                      <td>{listing.loc}</td>
                      <td>
                        <span className={`admin-status-pill ${pillClasses[listing.status || "active"]}`}>
                          {listing.status || "active"}
                        </span>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "6px" }}>
                          <button
                            className="btn"
                            style={{
                              padding: "4px 8px",
                              fontSize: "11px",
                              backgroundColor: "#f3f4f6",
                              color: "#374151",
                              border: "none",
                            }}
                            onClick={() => {
                              setEditingListing(listing);
                              setIsAddListingModalOpen(true);
                            }}
                          >
                            Edit
                          </button>
                          
                          <button
                            className="btn"
                            style={{
                              padding: "4px 8px",
                              fontSize: "11px",
                              backgroundColor: listing.status === "flagged" ? "#fef3c7" : "#e0f2fe",
                              color: listing.status === "flagged" ? "#92400e" : "#0369a1",
                              border: "none",
                            }}
                            onClick={() => onUpdateStatus(listing.id, listing.status === "flagged" ? "active" : "flagged")}
                          >
                            {listing.status === "flagged" ? "Approve" : "Flag"}
                          </button>
                          
                          <button
                            className="btn"
                            style={{
                              padding: "4px 8px",
                              fontSize: "11px",
                              backgroundColor: "#fee2e2",
                              color: "#991b1b",
                              border: "none",
                            }}
                            onClick={() => {
                              if (confirm(`Delete: "${listing.title}"?`)) onDeleteListing(listing.id);
                            }}
                          >
                            <i className="ti ti-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      // 3. ORDERS TAB (Cash-on-Delivery)
      case "Orders":
        return (
          <div className="admin-card">
            <div className="admin-card-head">
              <span className="admin-card-title">Manage Delivery Orders ({searchedOrders.length})</span>
            </div>
            
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer Details</th>
                    <th>Listing ID</th>
                    <th>Delivery Address</th>
                    <th>Delivery Notes</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Resolution Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {searchedOrders.map((order) => (
                    <tr key={order.id}>
                      <td style={{ fontWeight: 600 }}>#{order.id}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{order.customer_name}</div>
                        <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{order.customer_phone}</div>
                      </td>
                      <td style={{ fontWeight: 500 }}>ID: {order.listing_id}</td>
                      <td>{order.delivery_address}</td>
                      <td style={{ fontStyle: "italic", fontSize: "12px" }}>{order.delivery_notes || "None"}</td>
                      <td>
                        <span className={`admin-status-pill ${orderPillClasses[order.status]}`}>
                          {order.status}
                        </span>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "6px" }}>
                          {order.status === "Pending" && (
                            <button
                              className="btn"
                              style={{
                                padding: "4px 8px",
                                fontSize: "11px",
                                backgroundColor: "#e0f2fe",
                                color: "#0369a1",
                                border: "none",
                              }}
                              onClick={() => onUpdateOrderStatus(order.id, "Dispatched")}
                            >
                              Dispatch
                            </button>
                          )}
                          {order.status === "Dispatched" && (
                            <button
                              className="btn"
                              style={{
                                padding: "4px 8px",
                                fontSize: "11px",
                                backgroundColor: "#e8f5ee",
                                color: "#145f38",
                                border: "none",
                              }}
                              onClick={() => onUpdateOrderStatus(order.id, "Delivered")}
                            >
                              Complete
                            </button>
                          )}
                          {order.status !== "Delivered" && order.status !== "Cancelled" && (
                            <button
                              className="btn"
                              style={{
                                padding: "4px 8px",
                                fontSize: "11px",
                                backgroundColor: "#fee2e2",
                                color: "#991b1b",
                                border: "none",
                              }}
                              onClick={() => onUpdateOrderStatus(order.id, "Cancelled")}
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {searchedOrders.length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", padding: "20px", color: "var(--text-muted)" }}>
                        No orders placed.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );

      // 4. USERS TAB
      case "Users":
        return (
          <div className="admin-card">
            <div className="admin-card-head">
              <span className="admin-card-title">Manage Registered Users ({searchedUsers.length})</span>
            </div>
            
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Full Name</th>
                    <th>Account Type</th>
                    <th>Joined</th>
                    <th style={{ textAlign: "right" }}>Active Ads</th>
                    <th>Account Status</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {searchedUsers.map((user) => (
                    <tr key={user.id}>
                      <td style={{ fontWeight: 500 }}>#{user.id}</td>
                      <td>
                        <div className="admin-td-user">
                          <span className="admin-avatar-sm">{user.name.slice(0, 2).toUpperCase()}</span>
                          {user.name}
                        </div>
                      </td>
                      <td>{user.role}</td>
                      <td>{user.joined}</td>
                      <td style={{ textAlign: "right", fontWeight: 600 }}>{user.listingsCount}</td>
                      <td>
                        <span className={`admin-status-pill ${user.status === "Active" ? "admin-pill-active" : "admin-pill-removed"}`}>
                          {user.status}
                        </span>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <button
                          className="btn"
                          style={{
                            padding: "4px 8px",
                            fontSize: "11px",
                            backgroundColor: user.status === "Active" ? "#fee2e2" : "#e8f5ee",
                            color: user.status === "Active" ? "#991b1b" : "#145f38",
                            border: "none",
                            minWidth: "80px",
                          }}
                          onClick={() => toggleUserStatus(user.id)}
                        >
                          {user.status === "Active" ? "Suspend" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      // 5. REPORTS TAB
      case "Reports":
        return (
          <div className="admin-card">
            <div className="admin-card-head">
              <span className="admin-card-title">Active Moderation Tickets ({reports.length})</span>
            </div>
            
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Ticket ID</th>
                    <th>Target Listing</th>
                    <th>Listing Location</th>
                    <th>Reason Given</th>
                    <th>Reported By</th>
                    <th>Time Filed</th>
                    <th style={{ textAlign: "right" }}>Resolution Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((report) => (
                    <tr key={report.id}>
                      <td style={{ fontWeight: 600 }}>#{report.id.toUpperCase()}</td>
                      <td style={{ fontWeight: 500 }}>{report.title}</td>
                      <td>{report.seller}</td>
                      <td style={{ color: "#c0350f" }}>{report.reason}</td>
                      <td>{report.reportedBy}</td>
                      <td>{report.time}</td>
                      <td style={{ textAlign: "right" }}>
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "6px" }}>
                          <button
                            className="btn"
                            style={{
                              padding: "4px 8px",
                              fontSize: "11px",
                              backgroundColor: "#e8f5ee",
                              color: "#145f38",
                              border: "none",
                            }}
                            onClick={() => {
                              onUpdateStatus(report.listingId, "active");
                              setReports(prev => prev.filter(r => r.id !== report.id));
                            }}
                          >
                            Dismiss
                          </button>
                          <button
                            className="btn"
                            style={{
                              padding: "4px 8px",
                              fontSize: "11px",
                              backgroundColor: "#fee2e2",
                              color: "#991b1b",
                              border: "none",
                            }}
                            onClick={() => {
                              onDeleteListing(report.listingId);
                              setReports(prev => prev.filter(r => r.id !== report.id));
                            }}
                          >
                            Delete Ad
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {reports.length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", padding: "20px", color: "var(--text-muted)" }}>
                        No open reports. All clear!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );

      // 6. CATEGORIES TAB
      case "Categories":
        return (
          <div className="admin-card">
            <div className="admin-card-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="admin-card-title">Manage Marketplace Categories</span>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  setEditingCategory(null);
                  setAddCategoryError("");
                  setNewCategoryName("");
                  setNewCategoryEmoji("🏷️");
                  setIsAddCategoryModalOpen(true);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "8px 14px",
                  fontSize: "13px",
                  fontWeight: "500",
                  borderRadius: "6px"
                }}
              >
                <i className="ti ti-plus" aria-hidden="true"></i> Add Category
              </button>
            </div>
            
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Category Name</th>
                    <th>Visual Emoji</th>
                    <th style={{ textAlign: "right" }}>Listings Count</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {searchedCategories.map((cat) => {
                    const totalListings = listings.filter(l => l.category === cat.name).length;
                    return (
                      <tr key={cat.name}>
                        <td style={{ fontWeight: 600 }}>{cat.name}</td>
                        <td style={{ fontSize: "20px" }}>{cat.emoji}</td>
                        <td style={{ textAlign: "right", fontWeight: 600 }}>{totalListings}</td>
                        <td>
                          <span className={`admin-status-pill ${cat.active ? "admin-pill-active" : "admin-pill-removed"}`}>
                            {cat.active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <button
                            className="btn btn-secondary"
                            style={{
                              padding: "4px 8px",
                              fontSize: "11px",
                              marginRight: "6px",
                              border: "1px solid #cbd5e1"
                            }}
                            onClick={() => {
                              setEditingCategory(cat);
                              setNewCategoryName(cat.name);
                              setNewCategoryEmoji(cat.emoji);
                              setAddCategoryError("");
                              setIsAddCategoryModalOpen(true);
                            }}
                          >
                            Edit
                          </button>
                          <button
                            className="btn"
                            style={{
                              padding: "4px 8px",
                              fontSize: "11px",
                              backgroundColor: cat.active ? "#fee2e2" : "#e8f5ee",
                              color: cat.active ? "#991b1b" : "#145f38",
                              border: "none",
                              minWidth: "80px",
                            }}
                            onClick={() => toggleCategoryStatus(cat.name)}
                          >
                            {cat.active ? "Disable" : "Enable"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );

      // 7. FEATURED ADS TAB
      case "Featured":
        const promotedListings = listings.filter(l => l.promoted);
        return (
          <div className="admin-card">
            <div className="admin-card-head">
              <span className="admin-card-title">Active Promoted Campaigns ({promotedListings.length})</span>
            </div>
            
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Promoted Listing</th>
                    <th>Category</th>
                    <th>Daily Budget</th>
                    <th>Active Duration</th>
                    <th style={{ textAlign: "right" }}>Total Impressions</th>
                    <th style={{ textAlign: "right" }}>Click-Through Rate</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {promotedListings.map((l, i) => {
                    const impressions = (l.priceVal * 0.05 + 1200).toFixed(0);
                    const clicks = (parseFloat(impressions) * 0.04).toFixed(0);
                    return (
                      <tr key={l.id}>
                        <td style={{ fontWeight: 600 }}>
                          <span style={{ marginRight: "6px" }}>{l.emoji}</span>
                          {l.title}
                        </td>
                        <td>{l.category}</td>
                        <td style={{ fontWeight: 600, color: "#166534" }}>KSh 500 / day</td>
                        <td>{i % 2 === 0 ? "7 days remaining" : "14 days remaining"}</td>
                        <td style={{ textAlign: "right", fontWeight: 600 }}>{parseInt(impressions).toLocaleString()} views</td>
                        <td style={{ textAlign: "right", color: "var(--brand-dark)", fontWeight: 600 }}>4.1% ({parseInt(clicks).toLocaleString()} clicks)</td>
                        <td>
                          <button
                            className="btn"
                            style={{
                              padding: "4px 8px",
                              fontSize: "11px",
                              backgroundColor: "#fee2e2",
                              color: "#991b1b",
                              border: "none",
                            }}
                            onClick={() => onUpdateStatus(l.id, "active")}
                          >
                            Stop Campaign
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );

      // 8. SETTINGS TAB
      case "Settings":
        return (
          <div className="admin-card" style={{ maxWidth: "600px" }}>
            <div className="admin-card-head">
              <span className="admin-card-title">Global Marketplace Configurations</span>
            </div>

            {settingsSavedMsg && (
              <div style={{ backgroundColor: "#e8f5ee", color: "#145f38", padding: "10px", borderRadius: "6px", marginBottom: "16px", fontWeight: 500 }}>
                ✓ Settings saved successfully! Changes applied to in-memory configurations.
              </div>
            )}

            <form onSubmit={handleSaveSettings}>
              <div className="form-group">
                <label>Site Title Name</label>
                <input
                  type="text"
                  value={settings.siteName}
                  onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Support Contact Email Address</label>
                <input
                  type="email"
                  value={settings.supportEmail}
                  onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Maximum Price Allowed for Ads (KSh)</label>
                <input
                  type="text"
                  value={settings.maxPriceLimit}
                  onChange={(e) => setSettings({ ...settings, maxPriceLimit: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ display: "flex", alignItems: "center", gap: "8px", margin: "14px 0" }}>
                <input
                  type="checkbox"
                  checked={settings.allowPostings}
                  onChange={(e) => setSettings({ ...settings, allowPostings: e.target.checked })}
                  style={{ width: "16px", height: "16px", accentColor: "var(--brand)" }}
                />
                <label style={{ margin: 0, cursor: "pointer" }}>Allow new listings publication</label>
              </div>

              <div className="form-group" style={{ display: "flex", alignItems: "center", gap: "8px", margin: "14px 0" }}>
                <input
                  type="checkbox"
                  checked={settings.maintenanceMode}
                  onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                  style={{ width: "16px", height: "16px", accentColor: "var(--brand)" }}
                />
                <label style={{ margin: 0, cursor: "pointer", color: settings.maintenanceMode ? "#ef4444" : "inherit" }}>
                  Maintenance Offline Mode
                </label>
              </div>

              <button type="submit" className="btn btn-primary" style={{ marginTop: "10px" }}>
                Save Server Settings
              </button>
            </form>
          </div>
        );

      default:
        return <div>Tab not implemented.</div>;
    }
  };

  return (
    <div className="admin-shell admin-theme">
      {/* Mobile Drawer Overlay Backdrop */}
      {isMobileMenuOpen && (
        <div className="admin-backdrop" onClick={() => setIsMobileMenuOpen(false)}></div>
      )}

      {/* Sidebar Control Panel */}
      <div className={`admin-sidebar ${isMobileMenuOpen ? "mobile-open" : ""}`}>
        <div className="admin-s-logo">
          <div className="admin-s-logo-mark">
            <i className="ti ti-tag" aria-hidden="true"></i>
          </div>
          <div className="admin-s-logo-name">
            Quality<span>Bei</span> <span style={{ color: "#555", fontSize: "11px", fontWeight: 400 }}>admin</span>
          </div>
        </div>

        <div className="admin-s-section">Main</div>
        <a
          className={`admin-s-item ${activeTab === "Dashboard" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("Dashboard");
            setAdminSearch("");
            setIsMobileMenuOpen(false);
          }}
        >
          <i className="ti ti-layout-dashboard" aria-hidden="true"></i> Dashboard
        </a>
        <a
          className={`admin-s-item ${activeTab === "Listings" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("Listings");
            setAdminSearch("");
            setIsMobileMenuOpen(false);
          }}
        >
          <i className="ti ti-list-details" aria-hidden="true"></i> Listings{" "}
          <span className="admin-s-badge">{listings.length}</span>
        </a>
        <a
          className={`admin-s-item ${activeTab === "Orders" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("Orders");
            setAdminSearch("");
            setIsMobileMenuOpen(false);
          }}
        >
          <i className="ti ti-shopping-cart" aria-hidden="true"></i> Orders{" "}
          <span className="admin-s-badge" style={{ backgroundColor: "#10b981" }}>{(orders || []).length}</span>
        </a>
        <a
          className={`admin-s-item ${activeTab === "Users" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("Users");
            setAdminSearch("");
            setIsMobileMenuOpen(false);
          }}
        >
          <i className="ti ti-users" aria-hidden="true"></i> Users{" "}
          <span className="admin-s-badge" style={{ backgroundColor: "#64748b" }}>{users.length}</span>
        </a>
        <a
          className={`admin-s-item ${activeTab === "Reports" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("Reports");
            setAdminSearch("");
            setIsMobileMenuOpen(false);
          }}
        >
          <i className="ti ti-flag" aria-hidden="true"></i> Reports{" "}
          <span className="admin-s-badge" style={{ backgroundColor: "#ef4444" }}>
            {reports.length}
          </span>
        </a>

        <div className="admin-s-section">Content</div>
        <a
          className={`admin-s-item ${activeTab === "Categories" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("Categories");
            setAdminSearch("");
            setIsMobileMenuOpen(false);
          }}
        >
          <i className="ti ti-category" aria-hidden="true"></i> Categories
        </a>
        <a
          className={`admin-s-item ${activeTab === "Featured" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("Featured");
            setAdminSearch("");
            setIsMobileMenuOpen(false);
          }}
        >
          <i className="ti ti-star" aria-hidden="true"></i> Featured ads
        </a>

        <div className="admin-s-section">System</div>
        <a
          className={`admin-s-item ${activeTab === "Settings" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("Settings");
            setAdminSearch("");
            setIsMobileMenuOpen(false);
          }}
        >
          <i className="ti ti-settings" aria-hidden="true"></i> Settings
        </a>

        <div className="admin-s-footer">
          <div className="admin-s-user" onClick={onLogout} title={`Log out (Session: ${token.slice(0, 10)}...)`}>
            <div className="admin-s-avatar">AD</div>
            <div>
              <div className="admin-s-uname">Admin User</div>
              <div className="admin-s-urole">Super admin</div>
            </div>
            <i className="ti ti-logout" style={{ marginLeft: "auto", color: "#888", fontSize: "14px" }} aria-hidden="true"></i>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="admin-main">
        {/* Topbar */}
        <div className="admin-topbar">
          <div style={{ display: "flex", alignItems: "center" }}>
            <button
              className="admin-menu-toggle"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open sidebar menu"
            >
              <i className="ti ti-menu-2"></i>
            </button>
            <div className="admin-tb-title">{activeTab} Panel</div>
          </div>
          <div className="admin-tb-right">
            {activeTab !== "Settings" && (
              <div className="admin-tb-search">
                <i className="ti ti-search" aria-hidden="true"></i>
                <input
                  type="text"
                  placeholder={`Search ${activeTab.toLowerCase()}...`}
                  value={adminSearch}
                  onChange={(e) => setAdminSearch(e.target.value)}
                />
              </div>
            )}
            
            <div className="admin-tb-icon-btn" aria-label="Notifications">
              <i className="ti ti-bell" aria-hidden="true"></i>
              {(reports.length > 0 || (orders || []).some(o => o.status === "Pending")) && <span className="admin-notif-dot"></span>}
            </div>

            <button
              className="btn btn-primary admin-storefront-btn"
              onClick={onBackToMarket}
            >
              <i className="ti ti-arrow-left" aria-hidden="true"></i> <span>Storefront ↗</span>
            </button>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="admin-content">
          {renderTabContent()}
        </div>
      </div>
      <PostAdModal
        isOpen={isAddListingModalOpen}
        onClose={() => {
          setIsAddListingModalOpen(false);
          setEditingListing(null);
        }}
        onAddListing={onAddListing}
        editingListing={editingListing}
        onEditListing={onEditListing}
      />
      {isAddCategoryModalOpen && (
        <div className="modal-overlay" onClick={() => {
          setIsAddCategoryModalOpen(false);
          setEditingCategory(null);
        }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "400px" }}>
            <div className="modal-header">
              <h3>{editingCategory ? "Edit Category" : "Add New Category"}</h3>
              <button className="modal-close" onClick={() => {
                setIsAddCategoryModalOpen(false);
                setEditingCategory(null);
              }}>
                &times;
              </button>
            </div>
            <form onSubmit={handleSaveCategory}>
              <div className="modal-body">
                {addCategoryError && (
                  <div style={{ color: "#b91c1c", backgroundColor: "#fef2f2", padding: "10px", borderRadius: "6px", marginBottom: "16px", fontSize: "13px" }}>
                    {addCategoryError}
                  </div>
                )}
                <div className="form-group">
                  <label htmlFor="catName" style={{ fontWeight: 500, marginBottom: "6px", display: "block" }}>Category Name</label>
                  <input
                    id="catName"
                    type="text"
                    placeholder="e.g. Health & Beauty"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    required
                    style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--border)" }}
                  />
                </div>
                <div className="form-group" style={{ marginTop: "16px" }}>
                  <label htmlFor="catEmoji" style={{ fontWeight: 500, marginBottom: "6px", display: "block" }}>Visual Emoji</label>
                  <div style={{ display: "flex", gap: "10px" }}>
                    <input
                      id="catEmoji"
                      type="text"
                      placeholder="e.g. 💄"
                      value={newCategoryEmoji}
                      onChange={(e) => setNewCategoryEmoji(e.target.value)}
                      required
                      style={{ width: "80px", padding: "10px", borderRadius: "6px", border: "1px solid var(--border)", textAlign: "center", fontSize: "18px" }}
                    />
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
                      {["🏷️", "💄", "👶", "🚲", "🎮", "🐾", "📚", "🥦", "🎸", "⌚"].map(emoji => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => setNewCategoryEmoji(emoji)}
                          style={{
                            padding: "6px 8px",
                            fontSize: "16px",
                            background: newCategoryEmoji === emoji ? "#e0f2fe" : "#f3f4f6",
                            border: newCategoryEmoji === emoji ? "1px solid #38bdf8" : "1px solid transparent",
                            borderRadius: "6px",
                            cursor: "pointer"
                          }}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer" style={{ display: "flex", justifyContent: "flex-end", gap: "10px", padding: "16px 20px", borderTop: "1px solid var(--border)" }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setIsAddCategoryModalOpen(false);
                    setEditingCategory(null);
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmittingCategory}
                  style={{ display: "flex", alignItems: "center", gap: "6px" }}
                >
                  {isSubmittingCategory ? "Saving..." : (editingCategory ? "Save Changes" : "Add Category")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
