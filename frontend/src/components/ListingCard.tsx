import React, { useState } from "react";
import type { Listing } from "../types";
import { ShareModal } from "./ShareModal";

interface ListingCardProps {
  listing: Listing;
  isLiked: boolean;
  onLikeToggle: (id: string, e: React.MouseEvent) => void;
  onClick: () => void;
}

import { API_URL } from "../config";

export const ListingCard: React.FC<ListingCardProps> = ({
  listing,
  isLiked,
  onLikeToggle,
  onClick,
}) => {
  const [isShareOpen, setIsShareOpen] = useState(false);

  const badgeClassMap = {
    New: "",
    Used: " badge-used",
    Refurb: " badge-refurb",
  };

  const badgeClass = `badge${badgeClassMap[listing.badge] || ""}`;

  const rawContact = listing.contact ? listing.contact.trim() : "";
  const telHref = rawContact ? rawContact.replace(/[^0-9+]/g, "") : "";
  const digits = rawContact ? rawContact.replace(/[^0-9]/g, "") : "";
  const waNumber = digits ? (digits.startsWith("0") ? `254${digits.slice(1)}` : (digits.startsWith("254") ? digits : `254${digits}`)) : "";
  const waText = encodeURIComponent(`Hi, I am interested in your listing: "${listing.title}" on QualityBei.`);

  return (
    <>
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
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <button
                className="share-card-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsShareOpen(true);
                }}
                aria-label="Share listing"
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--text-muted)",
                  padding: "2px",
                  fontSize: "14px",
                  display: "inline-flex",
                  alignItems: "center",
                  transition: "color 0.15s",
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = "var(--brand)"}
                onMouseLeave={(e) => e.currentTarget.style.color = "var(--text-muted)"}
                title="Share listing"
              >
                <i className="ti ti-share" aria-hidden="true"></i>
              </button>
              <button
                className={`heart-btn ${isLiked ? "liked" : ""}`}
                onClick={(e) => onLikeToggle(listing.id, e)}
                aria-label={isLiked ? "Remove from saved" : "Save listing"}
              >
                <i className={`ti ti-heart${isLiked ? "-filled" : ""}`} aria-hidden="true"></i>
              </button>
            </div>
          </div>

        {/* Direct Contact Bar on Storefront Card */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: "8px",
            paddingTop: "6px",
            borderTop: "1px dashed var(--border)",
            gap: "6px",
          }}
        >
          {rawContact ? (
            <a
              href={`tel:${telHref}`}
              onClick={(e) => e.stopPropagation()}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                color: "var(--brand)",
                fontWeight: 600,
                fontSize: "11px",
                textDecoration: "none",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
              title={`Call seller (${rawContact})`}
            >
              <i className="ti ti-phone-call" style={{ fontSize: "12px", flexShrink: 0 }}></i>
              <span>{rawContact}</span>
            </a>
          ) : (
            <span style={{ fontSize: "11px", color: "var(--text-muted)", display: "inline-flex", alignItems: "center", gap: "4px" }}>
              <i className="ti ti-eye" style={{ fontSize: "12px" }}></i>
              View item
            </span>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: "4px", flexShrink: 0 }}>
            {waNumber && (
              <a
                href={`https://wa.me/${waNumber}?text=${waText}`}
                onClick={(e) => e.stopPropagation()}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "#25D366",
                  color: "#fff",
                  width: "20px",
                  height: "20px",
                  borderRadius: "50%",
                  fontSize: "12px",
                  textDecoration: "none",
                }}
                title="Chat on WhatsApp"
              >
                <i className="ti ti-brand-whatsapp"></i>
              </a>
            )}
            <span style={{ fontSize: "10px", color: "var(--text-muted)" }}>
              {listing.time}
            </span>
          </div>
        </div>
      </div>
    </div>

    <ShareModal
      isOpen={isShareOpen}
      listing={listing}
      onClose={() => setIsShareOpen(false)}
    />
  </>
);
};
