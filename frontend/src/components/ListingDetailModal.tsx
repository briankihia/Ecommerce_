import React, { useState } from "react";
import type { Listing } from "../types";

interface ListingDetailModalProps {
  listing: Listing | null;
  onClose: () => void;
}

export const ListingDetailModal: React.FC<ListingDetailModalProps> = ({
  listing,
  onClose,
}) => {
  const [contactRevealed, setContactRevealed] = useState(false);

  if (!listing) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Ad Details</h3>
          <button className="modal-close" onClick={onClose} aria-label="Close modal">
            <i className="ti ti-x" aria-hidden="true"></i>
          </button>
        </div>

        <div className="modal-body">
          <div className="detail-layout">
            <div className="detail-img">
              {listing.emoji}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "8px" }}>
              <div className="detail-price">{listing.price}</div>
              <div style={{ display: "flex", gap: "6px" }}>
                <span className={`badge ${listing.badge === "New" ? "" : listing.badge === "Used" ? "badge-used" : "badge-refurb"}`} style={{ position: "static" }}>
                  {listing.badge}
                </span>
                {listing.promoted && (
                  <span className="featured-badge" style={{ position: "static" }}>
                    ⭐ Featured
                  </span>
                )}
              </div>
            </div>

            <h2 className="detail-title">{listing.title}</h2>

            <div className="detail-info-grid">
              <div className="info-item">
                <span className="info-label">Location</span>
                <span className="info-val" style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <i className="ti ti-map-pin" aria-hidden="true"></i> {listing.loc}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Seller Type</span>
                <span className="info-val">{listing.sellerType}s</span>
              </div>
              <div className="info-item">
                <span className="info-label">Posted</span>
                <span className="info-val">{listing.time}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Category</span>
                <span className="info-val">{listing.category}</span>
              </div>
            </div>

            <div style={{ marginTop: "10px" }}>
              <h4 style={{ fontSize: "14px", fontWeight: "600", marginBottom: "6px" }}>Description</h4>
              <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6" }}>
                {listing.description || "No description provided for this listing."}
              </p>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          {contactRevealed ? (
            <div style={{ marginRight: "auto", display: "flex", alignItems: "center", gap: "8px", background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "8px 12px", borderRadius: "6px", fontSize: "13px", color: "#166534" }}>
              <i className="ti ti-phone-call" style={{ fontSize: "16px" }}></i>
              <strong>+254 700 123456</strong>
            </div>
          ) : (
            <button className="btn btn-primary" style={{ marginRight: "auto" }} onClick={() => setContactRevealed(true)}>
              Show Contact Info
            </button>
          )}
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
