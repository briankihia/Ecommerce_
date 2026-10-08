import React, { useState } from "react";
import type { Listing } from "../types";

interface ShareModalProps {
  listing: Listing | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  listing,
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !listing) return null;

  // Construct absolute URL for the listing
  const shareUrl = `${window.location.origin}/?listing=${listing.id}`;

  const messageText = `🛍️ *${listing.title}*\n💰 *Price:* ${listing.price}\n📍 *Location:* ${listing.loc}\n🏷️ *Category:* ${listing.category}\n\n👉 View details & order on QualityBei:\n${shareUrl}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      const input = document.createElement("input");
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${listing.title} | QualityBei`,
          text: `Check out ${listing.title} (${listing.price}) on QualityBei!`,
          url: shareUrl,
        });
      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error("Error sharing:", err);
        }
      }
    } else {
      handleCopyLink();
    }
  };

  const waShareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(messageText)}`;
  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(`Check out ${listing.title} on QualityBei! ${shareUrl}`)}`;
  const telegramShareUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(`${listing.title} - ${listing.price}`)}`;
  const fbShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1200 }}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: "420px", padding: "24px", borderRadius: "12px" }}
      >
        <div className="modal-header" style={{ marginBottom: "16px", paddingBottom: "12px", borderBottom: "1px solid var(--border)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "8px",
                background: "var(--brand-light)",
                color: "var(--brand)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "16px",
              }}
            >
              <i className="ti ti-share" aria-hidden="true"></i>
            </div>
            <h3 style={{ fontSize: "17px", fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>
              Share Product
            </h3>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close modal">
            <i className="ti ti-x" aria-hidden="true"></i>
          </button>
        </div>

        {/* Product Preview Card */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            background: "var(--surface-0)",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            padding: "10px 12px",
            marginBottom: "18px",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "6px",
              background: "#eee",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "20px",
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            {listing.images && listing.images.length > 0 ? (
              <img
                src={listing.images[0].startsWith("/static") ? `${import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"}${listing.images[0]}` : listing.images[0]}
                alt={listing.title}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <span>{listing.emoji}</span>
            )}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {listing.title}
            </div>
            <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--brand)" }}>
              {listing.price}
            </div>
          </div>
        </div>

        {/* Social Share Channels */}
        <div style={{ marginBottom: "18px" }}>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "10px" }}>
            Share to Apps & Chats
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px" }}>
            {/* WhatsApp */}
            <a
              href={waShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "6px",
                padding: "10px 4px",
                borderRadius: "8px",
                background: "#f0fdf4",
                border: "1px solid #bbf7d0",
                color: "#15803d",
                textDecoration: "none",
                fontSize: "11px",
                fontWeight: 600,
                textAlign: "center",
                transition: "transform 0.15s",
              }}
              title="Share directly to WhatsApp"
            >
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: "#25D366",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "18px",
                }}
              >
                <i className="ti ti-brand-whatsapp"></i>
              </div>
              WhatsApp
            </a>

            {/* Telegram */}
            <a
              href={telegramShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "6px",
                padding: "10px 4px",
                borderRadius: "8px",
                background: "#f0f9ff",
                border: "1px solid #bae6fd",
                color: "#0369a1",
                textDecoration: "none",
                fontSize: "11px",
                fontWeight: 600,
                textAlign: "center",
                transition: "transform 0.15s",
              }}
              title="Share on Telegram"
            >
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: "#229ED9",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "18px",
                }}
              >
                <i className="ti ti-brand-telegram"></i>
              </div>
              Telegram
            </a>

            {/* X / Twitter */}
            <a
              href={xShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "6px",
                padding: "10px 4px",
                borderRadius: "8px",
                background: "#f8fafc",
                border: "1px solid #e2e8f0",
                color: "#0f172a",
                textDecoration: "none",
                fontSize: "11px",
                fontWeight: 600,
                textAlign: "center",
                transition: "transform 0.15s",
              }}
              title="Share on X (Twitter)"
            >
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: "#000",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "16px",
                }}
              >
                <i className="ti ti-brand-x"></i>
              </div>
              X / Post
            </a>

            {/* Facebook */}
            <a
              href={fbShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "6px",
                padding: "10px 4px",
                borderRadius: "8px",
                background: "#eff6ff",
                border: "1px solid #bfdbfe",
                color: "#1d4ed8",
                textDecoration: "none",
                fontSize: "11px",
                fontWeight: 600,
                textAlign: "center",
                transition: "transform 0.15s",
              }}
              title="Share on Facebook"
            >
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: "#1877F2",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "18px",
                }}
              >
                <i className="ti ti-brand-facebook"></i>
              </div>
              Facebook
            </a>
          </div>
        </div>

        {/* Copy Direct Link Section */}
        <div>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "6px" }}>
            Direct Product Link
          </label>
          <div style={{ display: "flex", gap: "8px" }}>
            <input
              type="text"
              readOnly
              value={shareUrl}
              onClick={(e) => (e.target as HTMLInputElement).select()}
              style={{
                flex: 1,
                padding: "9px 12px",
                fontSize: "12px",
                background: "var(--surface-1)",
                border: "1px solid var(--border)",
                borderRadius: "6px",
                color: "var(--text-secondary)",
                outline: "none",
              }}
            />
            <button
              onClick={handleCopyLink}
              style={{
                padding: "9px 16px",
                background: copied ? "#16a34a" : "var(--brand)",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                fontWeight: 600,
                fontSize: "12px",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                transition: "background 0.2s",
                whiteSpace: "nowrap",
              }}
            >
              <i className={copied ? "ti ti-check" : "ti ti-copy"} style={{ fontSize: "14px" }}></i>
              {copied ? "Copied!" : "Copy Link"}
            </button>
          </div>
        </div>

        {/* Native Mobile Share Button (if available) */}
        {typeof navigator !== "undefined" && typeof navigator.share === "function" && (
          <button
            onClick={handleNativeShare}
            style={{
              width: "100%",
              marginTop: "14px",
              padding: "10px",
              background: "var(--surface-0)",
              border: "1px solid var(--border)",
              borderRadius: "6px",
              color: "var(--text-primary)",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
            }}
          >
            <i className="ti ti-share-3" style={{ fontSize: "14px" }}></i>
            More Sharing Options
          </button>
        )}
      </div>
    </div>
  );
};
