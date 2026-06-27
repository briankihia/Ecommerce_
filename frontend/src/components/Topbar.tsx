import React from "react";

interface TopbarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchLocation: string;
  setSearchLocation: (location: string) => void;
  onPostClick: () => void;
  onAdminClick: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  searchQuery,
  setSearchQuery,
  searchLocation,
  setSearchLocation,
  onPostClick,
  onAdminClick,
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
          Mark<span>et</span>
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

      <div className="topbar-links">
        <a href="#notifications" title="Notifications">
          <i className="ti ti-bell" aria-hidden="true"></i>
        </a>
        <a href="#messages" title="Messages">
          <i className="ti ti-message" aria-hidden="true"></i>
        </a>
        <a onClick={onAdminClick} title="Admin Portal" style={{ color: "var(--accent)", fontWeight: 600 }}>
          <i className="ti ti-settings" aria-hidden="true"></i> Admin Panel
        </a>
        <a href="#signin" title="Sign In">
          <i className="ti ti-user" aria-hidden="true"></i> Sign in
        </a>
      </div>

      <button className="post-btn" onClick={onPostClick}>
        + Post ad ↗
      </button>
    </div>
  );
};
