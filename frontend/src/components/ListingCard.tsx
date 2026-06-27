import React from "react";
import type { Listing } from "../types";

interface ListingCardProps {
  listing: Listing;
  isLiked: boolean;
  onLikeToggle: (id: string, e: React.MouseEvent) => void;
  onClick: () => void;
}

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export const ListingCard: React.FC<ListingCardProps> = ({
  listing,
  isLiked,
  onLikeToggle,
  onClick,
}) => {
  const badgeClassMap = {
    New: "",
    Used: " badge-used",
    Refurb: " badge-refurb",
  };

  const badgeClass = `badge${badgeClassMap[listing.badge] || ""}`;

  return (
    <div
      className={`card ${listing.promoted ? "promoted-card" : ""}`}
      onClick={onClick}
    >
      <div className="card-img-container">
        {listing.images && listing.images.length > 0 ? (
          <img
            src={listing.images[0].startsWith("/static") ? `${API_URL}${listing.images[0]}` : listing.images[0]}
            alt={listing.title}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <div className="img-placeholder">{listing.emoji}</div>
        )}
        <span className={badgeClass}>{listing.badge}</span>
        {listing.promoted && (
          <span className="featured-badge">⭐ Featured</span>
        )}
      </div>
      <div className="card-body">
        <div className="card-price">{listing.price}</div>
        <div className="card-title">{listing.title}</div>
        <div className="card-meta">
          <span style={{ display: "flex", alignItems: "center", gap: "3px" }}>
            <i className="ti ti-map-pin" style={{ fontSize: "11px" }} aria-hidden="true"></i>
            {listing.loc}
          </span>
          <button
            className={`heart-btn ${isLiked ? "liked" : ""}`}
            onClick={(e) => onLikeToggle(listing.id, e)}
            aria-label={isLiked ? "Remove from saved" : "Save listing"}
          >
            <i className={`ti ti-heart${isLiked ? "-filled" : ""}`} aria-hidden="true"></i>
          </button>
        </div>
        <div style={{ fontSize: "10px", color: "var(--text-muted)", marginTop: "4px" }}>
          {listing.time}
        </div>
      </div>
    </div>
  );
};
