import React from "react";
import type { Listing } from "../types";
import { ListingCard } from "./ListingCard";

interface ListingGridProps {
  listings: Listing[];
  likedIds: Set<string>;
  onLikeToggle: (id: string, e: React.MouseEvent) => void;
  onListingClick: (listing: Listing) => void;
  viewMode: "grid" | "list";
}

export const ListingGrid: React.FC<ListingGridProps> = ({
  listings,
  likedIds,
  onLikeToggle,
  onListingClick,
  viewMode,
}) => {
  if (listings.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--text-secondary)" }}>
        <i className="ti ti-search" style={{ fontSize: "40px", color: "var(--text-muted)", marginBottom: "12px", display: "inline-block" }}></i>
        <h3 style={{ fontSize: "16px", fontWeight: "600", color: "var(--text-primary)" }}>No listings found</h3>
        <p style={{ fontSize: "13px", marginTop: "4px" }}>Try adjusting your keywords, price range, or filter options.</p>
      </div>
    );
  }

  return (
    <div className={`listings ${viewMode === "list" ? "list-view" : ""}`}>
      {listings.map((item) => (
        <ListingCard
          key={item.id}
          listing={item}
          isLiked={likedIds.has(item.id)}
          onLikeToggle={onLikeToggle}
          onClick={() => onListingClick(item)}
        />
      ))}
    </div>
  );
};
