import React, { useState } from "react";
import type { Listing } from "../types";

interface ListingDetailModalProps {
  listing: Listing | null;
  onClose: () => void;
  onPlaceOrderClick: (listing: Listing) => void;
}

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export const ListingDetailModal: React.FC<ListingDetailModalProps> = ({
  listing,
  onClose,
  onPlaceOrderClick,
}) => {
  const [contactRevealed, setContactRevealed] = useState(false);
  const [currentImgIndex, setCurrentImgIndex] = useState(0);

  if (!listing) return null;

  // Reset index on change
  const hasImages = listing.images && listing.images.length > 0;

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
            
            {/* Visual Carousel if multiple images exist, else default emoji block */}
            {hasImages ? (
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: "220px",
                  borderRadius: "8px",
                  overflow: "hidden",
                  background: "#f1f5f9",
                  border: "0.5px solid var(--border)",
                  marginBottom: "16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <img
                  src={
                    listing.images![currentImgIndex].startsWith("/static")
                      ? `${API_URL}${listing.images![currentImgIndex]}`
                      : listing.images![currentImgIndex]
                  }
                  alt={listing.title}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    maxHeight: "220px",
                  }}
                />

                {listing.images!.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentImgIndex((prev) =>
                          prev === 0 ? listing.images!.length - 1 : prev - 1
                        );
                      }}
                      style={{
                        position: "absolute",
                        left: "8px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "rgba(0, 0, 0, 0.4)",
                        color: "#fff",
                        border: "none",
                        borderRadius: "50%",
                        width: "26px",
                        height: "26px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "16px",
                        padding: 0,
                      }}
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentImgIndex((prev) =>
                          prev === listing.images!.length - 1 ? 0 : prev + 1
                        );
                      }}
                      style={{
                        position: "absolute",
                        right: "8px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "rgba(0, 0, 0, 0.4)",
                        color: "#fff",
                        border: "none",
                        borderRadius: "50%",
                        width: "26px",
                        height: "26px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "16px",
                        padding: 0,
                      }}
                    >
                      ›
                    </button>
                    <div
                      style={{
                        position: "absolute",
                        bottom: "8px",
                        left: "50%",
                        transform: "translateX(-50%)",
                        display: "flex",
                        gap: "4px",
                      }}
                    >
                      {listing.images!.map((_, idx) => (
                        <span
                          key={idx}
                          style={{
                            width: "6px",
                            height: "6px",
                            borderRadius: "50%",
                            backgroundColor:
                              idx === currentImgIndex
                                ? "var(--brand)"
                                : "rgba(255, 255, 255, 0.6)",
                            display: "inline-block",
                            transition: "background 0.2s",
                          }}
                        ></span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="detail-img">
                {listing.emoji}
              </div>
            )}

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

        <div className="modal-footer" style={{ gap: "10px" }}>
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

          {/* Place Order checkout flow */}
          <button
            className="btn btn-primary"
            style={{
              backgroundColor: "var(--accent)",
              borderColor: "var(--accent)",
              color: "#5d4200",
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
            onClick={() => onPlaceOrderClick(listing)}
          >
            <i className="ti ti-shopping-cart" aria-hidden="true"></i> Place Order 📦
          </button>

          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
