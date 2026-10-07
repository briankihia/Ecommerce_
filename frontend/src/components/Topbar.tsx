import React from "react";

interface TopbarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchLocation: string;
  setSearchLocation: (location: string) => void;
  onPostClick: () => void;
  userEmail: string | null;
  onSignInClick: () => void;
  onSignOutClick: () => void;
  onMyOrdersClick: () => void;
  isAdmin?: boolean;
  onAdminPanelClick?: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  searchQuery,
  setSearchQuery,
  searchLocation,
  setSearchLocation,
  onPostClick,
  userEmail,
  onSignInClick,
  onSignOutClick,
  onMyOrdersClick,
  isAdmin = false,
  onAdminPanelClick,
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <div className="topbar">
      <div className="logo">
        <div className="logo-icon">
          <i className="ti ti-tag" aria-hidden="true"></i>
        </div>
        <div className="logo-text">
          Quality<span>Bei</span>
        </div>
      </div>
      
      <form className="search-wrap" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="What are you looking for?"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <select
          value={searchLocation}
          onChange={(e) => setSearchLocation(e.target.value)}
        >
          <option value="All">All Kenya</option>
          <option value="Nairobi">Nairobi</option>
          <option value="Mombasa">Mombasa</option>
          <option value="Kisumu">Kisumu</option>
          <option value="Nakuru">Nakuru</option>
        </select>
        <button type="submit" className="search-btn" aria-label="Search">
          <i className="ti ti-search" aria-hidden="true"></i>
        </button>
      </form>

      <div className="topbar-links" style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        {userEmail ? (
          <>
            <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: "4px" }}>
              <i className="ti ti-user-check" style={{ color: "var(--brand)", fontSize: "16px" }}></i>
              {userEmail.split("@")[0]}
            </span>
            {isAdmin && onAdminPanelClick && (
              <a onClick={onAdminPanelClick} style={{ cursor: "pointer", fontWeight: 700, color: "var(--brand)", display: "flex", alignItems: "center", gap: "4px" }}>
                <i className="ti ti-settings" aria-hidden="true"></i> Dashboard
              </a>
            )}
            <a onClick={onMyOrdersClick} style={{ cursor: "pointer", fontWeight: 600, display: "flex", alignItems: "center", gap: "4px" }}>
              <i className="ti ti-package" aria-hidden="true"></i> My Orders
            </a>
            <a onClick={onSignOutClick} title="Sign Out" style={{ color: "#ef4444", fontWeight: 500, cursor: "pointer" }}>
              Sign out
            </a>
          </>
        ) : (
          <a onClick={onSignInClick} style={{ cursor: "pointer" }}>
            <i className="ti ti-user" aria-hidden="true"></i> Sign in
          </a>
        )}
      </div>

      {isAdmin && (
        <button className="post-btn" onClick={onPostClick}>
          + Post ad ↗
        </button>
      )}
    </div>
  );
};
