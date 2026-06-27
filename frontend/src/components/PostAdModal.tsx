import React, { useState, useEffect } from "react";
import type { Listing } from "../types";
import { CATEGORIES } from "./CategoryBar";

interface PostAdModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddListing: (newListing: Listing) => void;
}

const CATEGORY_EMOJIS: Record<string, string> = {
  "All": "🏷️",
  "Phones & Tablets": "📱",
  "Electronics": "💻",
  "Cars": "🚗",
  "Property": "🏠",
  "Furniture": "🛋️",
  "Fashion": "👕",
  "Jobs": "💼",
  "Services": "🛠️",
  "Agriculture": "🌾",
};

export const PostAdModal: React.FC<PostAdModalProps> = ({
  isOpen,
  onClose,
  onAddListing,
}) => {
  const [title, setTitle] = useState("");
  const [priceInput, setPriceInput] = useState("");
  const [category, setCategory] = useState("Phones & Tablets");
  const [badge, setBadge] = useState<"New" | "Used" | "Refurb">("Used");
  const [locationKey, setLocationKey] = useState("Nairobi");
  const [specificLoc, setSpecificLoc] = useState("");
  const [sellerType, setSellerType] = useState<"Individual" | "Shop">("Individual");
  const [description, setDescription] = useState("");
  const [promoted, setPromoted] = useState(false);

  // Reset fields on modal open
  useEffect(() => {
    if (isOpen) {
      setTitle("");
      setPriceInput("");
      setCategory("Phones & Tablets");
      setBadge("Used");
      setLocationKey("Nairobi");
      setSpecificLoc("");
      setSellerType("Individual");
      setDescription("");
      setPromoted(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !priceInput) {
      alert("Please fill in the title and price.");
      return;
    }

    const priceNum = parseInt(priceInput.replace(/[^0-9]/g, "")) || 0;
    const formattedPrice = `KSh ${priceNum.toLocaleString()}`;
    const emoji = CATEGORY_EMOJIS[category] || "🏷️";
    
    // Format neighborhood/specific area
    let locText = specificLoc.trim();
    if (!locText) {
      locText = locationKey === "Nairobi" ? "CBD, NBI" : locationKey;
    } else if (locationKey === "Nairobi" && !locText.toUpperCase().includes("NBI")) {
      locText = `${locText}, NBI`;
    }

    const newListing: Listing = {
      id: Date.now().toString(),
      emoji,
      title,
      price: formattedPrice,
      priceVal: priceNum,
      loc: locText,
      locationKey,
      time: "Just now",
      badge,
      promoted,
      category,
      sellerType,
      description,
    };

    onAddListing(newListing);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Post New Listing</h3>
          <button className="modal-close" onClick={onClose} aria-label="Close modal">
            <i className="ti ti-x" aria-hidden="true"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label htmlFor="title">Title</label>
              <input
                id="title"
                type="text"
                placeholder="e.g. iPhone 15 Pro Max 256GB"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="price">Price (KSh)</label>
                <input
                  id="price"
                  type="text"
                  placeholder="e.g. 145000"
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value.replace(/[^0-9]/g, ""))}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="category">Category</label>
                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {CATEGORIES.filter(c => c !== "All").map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="condition">Condition</label>
                <select
                  id="condition"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value as any)}
                >
                  <option value="New">New</option>
                  <option value="Used">Used</option>
                  <option value="Refurb">Refurbished</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="sellerType">Seller Type</label>
                <select
                  id="sellerType"
                  value={sellerType}
                  onChange={(e) => setSellerType(e.target.value as any)}
                >
                  <option value="Individual">Individual</option>
                  <option value="Shop">Shop (Dealer)</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="location">City</label>
                <select
                  id="location"
                  value={locationKey}
                  onChange={(e) => setLocationKey(e.target.value)}
                >
                  <option value="Nairobi">Nairobi</option>
                  <option value="Mombasa">Mombasa</option>
                  <option value="Kisumu">Kisumu</option>
                  <option value="Nakuru">Nakuru</option>
                  <option value="Eldoret">Eldoret</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="neighborhood">Neighborhood / Area</label>
                <input
                  id="neighborhood"
                  type="text"
                  placeholder="e.g. Westlands"
                  value={specificLoc}
                  onChange={(e) => setSpecificLoc(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="desc">Description</label>
              <textarea
                id="desc"
                rows={3}
                placeholder="Describe your item..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ display: "flex", alignItems: "center", gap: "8px", margin: "10px 0" }}>
              <input
                id="promoted"
                type="checkbox"
                checked={promoted}
                onChange={(e) => setPromoted(e.target.checked)}
                style={{ width: "16px", height: "16px", accentColor: "var(--brand)" }}
              />
              <label htmlFor="promoted" style={{ margin: 0, cursor: "pointer", userSelect: "none" }}>
                Feature listing (Boost views by 10x) ⭐
              </label>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Publish Ad
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
