import React, { useState } from "react";
import type { Listing } from "../types";
import { ShareModal } from "./ShareModal";

interface ListingDetailModalProps {
  listing: Listing | null;
  onClose: () => void;
  onPlaceOrderClick: (listing: Listing) => void;
}

import { API_URL } from "../config";

export const ListingDetailModal: React.FC<ListingDetailModalProps> = ({
  listing,
  onClose,
  onPlaceOrderClick,
}) => {
  const [contactRevealed, setContactRevealed] = useState(false);
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const [isShareOpen, setIsShareOpen] = useState(false);

  if (!listing) return null;

  // Reset index on change
  const hasImages = listing.images && listing.images.length > 0;

  return (
    <>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h3>Ad Details</h3>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <button
                type="button"
                onClick={() => setIsShareOpen(true)}
                style={{
                  background: "var(--brand-light)",
                  border: "1px solid #bbf7d0",
                  borderRadius: "6px",
                  padding: "5px 12px",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "5px",
                  color: "var(--brand-dark)",
                }}
                title="Share listing to WhatsApp or copy link"
              >
                <i className="ti ti-share" style={{ fontSize: "14px" }}></i>
                Share
              </button>
              <button className="modal-close" onClick={onClose} aria-label="Close modal">
                <i className="ti ti-x" aria-hidden="true"></i>
              </button>
            </div>
          </div>

        <div className="modal-body">
          <div className="detail-layout">
            
            {/* Visual Carousel if multiple images exist, else default emoji block */}
            {hasImages ? (
              <div>
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "360px",
                    borderRadius: "10px",
                    overflow: "hidden",
                    background: "#0f172a",
                    border: "0.5px solid var(--border)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "inset 0 0 20px rgba(0,0,0,0.1)",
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
                      maxHeight: "360px",
                      imageRendering: "-webkit-optimize-contrast",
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
                          left: "10px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          background: "rgba(15, 23, 42, 0.6)",
                          color: "#fff",
                          border: "1px solid rgba(255,255,255,0.2)",
                          borderRadius: "50%",
                          width: "34px",
                          height: "34px",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "20px",
                          padding: 0,
                          backdropFilter: "blur(4px)",
                          transition: "background 0.15s",
                        }}
                        aria-label="Previous photo"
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
                          right: "10px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          background: "rgba(15, 23, 42, 0.6)",
                          color: "#fff",
                          border: "1px solid rgba(255,255,255,0.2)",
                          borderRadius: "50%",
                          width: "34px",
                          height: "34px",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "20px",
                          padding: 0,
                          backdropFilter: "blur(4px)",
                          transition: "background 0.15s",
                        }}
                        aria-label="Next photo"
                      >
                        ›
                      </button>
                      <div
                        style={{
                          position: "absolute",
                          bottom: "10px",
                          left: "50%",
                          transform: "translateX(-50%)",
                          display: "flex",
                          gap: "6px",
                          background: "rgba(0,0,0,0.4)",
                          padding: "4px 8px",
                          borderRadius: "12px",
                          backdropFilter: "blur(4px)",
                        }}
                      >
                        {listing.images!.map((_, idx) => (
                          <span
                            key={idx}
                            onClick={() => setCurrentImgIndex(idx)}
                            style={{
                              width: idx === currentImgIndex ? "16px" : "6px",
                              height: "6px",
                              borderRadius: "3px",
                              backgroundColor:
                                idx === currentImgIndex
                                  ? "var(--brand)"
                                  : "rgba(255, 255, 255, 0.5)",
                              display: "inline-block",
                              cursor: "pointer",
                              transition: "all 0.2s",
                            }}
                          ></span>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* Clickable thumbnail filmstrip */}
                {listing.images!.length > 1 && (
                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      marginTop: "10px",
                      overflowX: "auto",
                      paddingBottom: "2px",
                    }}
                  >
                    {listing.images!.map((imgUrl, idx) => {
                      const fullUrl = imgUrl.startsWith("/static") ? `${API_URL}${imgUrl}` : imgUrl;
                      const isActive = idx === currentImgIndex;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCurrentImgIndex(idx)}
                          style={{
                            width: "64px",
                            height: "64px",
                            borderRadius: "8px",
                            overflow: "hidden",
                            border: isActive ? "2.5px solid var(--brand)" : "1px solid var(--border)",
                            background: "#0f172a",
                            cursor: "pointer",
                            padding: 0,
                            flexShrink: 0,
                            opacity: isActive ? 1 : 0.6,
                            transition: "all 0.15s ease",
                            transform: isActive ? "scale(1.02)" : "scale(1)",
                          }}
                        >
                          <img
                            src={fullUrl}
                            alt={`Thumbnail ${idx + 1}`}
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                        </button>
                      );
                    })}
                  </div>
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
                <span className="info-val">{listing.sellerType}s ({listing.seller || "Verified Seller"})</span>
              </div>
              <div className="info-item">
                <span className="info-label">Seller Contact</span>
                <span className="info-val" style={{ display: "flex", alignItems: "center", gap: "4px", color: "var(--brand)", fontWeight: 600 }}>
                  <i className="ti ti-phone" aria-hidden="true"></i> {listing.contact ? listing.contact.trim() : "Not provided"}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Category</span>
                <span className="info-val">{listing.category}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Posted</span>
                <span className="info-val">{listing.time}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Condition</span>
                <span className="info-val">{listing.badge}</span>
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

        <div className="modal-footer" style={{ gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
          {contactRevealed ? (
            <div style={{ marginRight: "auto", display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              {(() => {
                const rawContact = listing.contact ? listing.contact.trim() : "";
                if (!rawContact) {
                  return (
                    <span style={{ fontSize: "13px", color: "var(--text-muted)", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                      <i className="ti ti-info-circle"></i> Contact number not provided
                    </span>
                  );
                }

                const telHref = rawContact.replace(/[^0-9+]/g, "");
                const digits = rawContact.replace(/[^0-9]/g, "");
                const waNumber = digits.startsWith("0") ? `254${digits.slice(1)}` : (digits.startsWith("254") ? digits : `254${digits}`);
                const waText = encodeURIComponent(`Hi, I am interested in your listing: "${listing.title}" on QualityBei.`);

                return (
                  <>
                    <a
                      href={`tel:${telHref}`}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        background: "#f0fdf4",
                        border: "1px solid #bbf7d0",
                        padding: "7px 12px",
                        borderRadius: "6px",
                        fontSize: "13px",
                        color: "#166534",
                        fontWeight: 600,
                        textDecoration: "none",
                      }}
                      title="Click to call seller"
                    >
                      <i className="ti ti-phone-call" style={{ fontSize: "15px" }}></i>
                      {rawContact}
                    </a>

                    <a
                      href={`https://wa.me/${waNumber}?text=${waText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        background: "#25D366",
                        border: "1px solid #20bd5a",
                        padding: "7px 12px",
                        borderRadius: "6px",
                        fontSize: "13px",
                        color: "#ffffff",
                        fontWeight: 600,
                        textDecoration: "none",
                      }}
                      title="Chat on WhatsApp"
                    >
                      <i className="ti ti-brand-whatsapp" style={{ fontSize: "16px" }}></i>
                      WhatsApp
                    </a>
                  </>
                );
              })()}
            </div>
          ) : (
            <button
              className="btn btn-primary"
              style={{ marginRight: "auto", display: "inline-flex", alignItems: "center", gap: "6px" }}
              onClick={() => setContactRevealed(true)}
            >
              <i className="ti ti-phone" aria-hidden="true"></i> Show Contact Info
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

          <button
            className="btn btn-secondary"
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
            onClick={() => setIsShareOpen(true)}
            title="Share this product"
          >
            <i className="ti ti-share" aria-hidden="true"></i> Share
          </button>

          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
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
