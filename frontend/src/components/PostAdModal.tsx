import React, { useState, useEffect } from "react";
import type { Listing } from "../types";
import { CATEGORIES } from "./CategoryBar";

interface PostAdModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddListing: (newListing: Listing) => Promise<void>;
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

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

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
  
  // Multiple image upload states
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);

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
      setSelectedFiles([]);
      setPreviewUrls([]);
      setIsUploading(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Handle files selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setSelectedFiles((prev) => [...prev, ...filesArray].slice(0, 5)); // max 5 images
      
      const newPreviews = filesArray.map((file) => URL.createObjectURL(file));
      setPreviewUrls((prev) => [...prev, ...newPreviews].slice(0, 5));
    }
  };

  // Remove selected file from queue
  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    // Revoke the object URL to free memory
    URL.revokeObjectURL(previewUrls[index]);
    setPreviewUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !priceInput) {
      alert("Please fill in the title and price.");
      return;
    }

    setIsUploading(true);
    let uploadedUrls: string[] = [];

    // 1. Upload files first if any are selected
    if (selectedFiles.length > 0) {
      const formData = new FormData();
      selectedFiles.forEach((file) => {
        formData.append("files", file);
      });

      try {
        const response = await fetch(`${API_URL}/api/upload`, {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          throw new Error("Failed to upload product images.");
        }

        uploadedUrls = await response.json();
      } catch (err: any) {
        alert(err.message || "Image upload failed. Submitting product without custom images.");
      }
    }

    const priceNum = parseInt(priceInput.replace(/[^0-9]/g, "")) || 0;
    const formattedPrice = `KSh ${priceNum.toLocaleString()}`;
    const emoji = CATEGORY_EMOJIS[category] || "🏷️";
    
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
      images: uploadedUrls,
    };

    try {
      await onAddListing(newListing);
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "540px" }}>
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
                placeholder="e.g. iPhone 15 Pro Max 256GB Space Black"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            {/* Images upload row */}
            <div className="form-group" style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", marginBottom: "6px" }}>Product Images (Up to 5 images)</label>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                  id="file-upload-input"
                  disabled={isUploading}
                />
                <label
                  htmlFor="file-upload-input"
                  style={{
                    width: "74px",
                    height: "74px",
                    border: "1px dashed var(--border)",
                    borderRadius: "8px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: isUploading ? "not-allowed" : "pointer",
                    background: "var(--surface-1)",
                    color: "var(--text-secondary)",
                    fontSize: "11px",
                    margin: 0,
                  }}
                >
                  <i className="ti ti-plus" style={{ fontSize: "18px", marginBottom: "4px" }}></i>
                  Add
                </label>
                {previewUrls.map((url, idx) => (
                  <div key={idx} style={{ position: "relative", width: "74px", height: "74px" }}>
                    <img
                      src={url}
                      alt="Thumbnail Preview"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        borderRadius: "8px",
                        border: "0.5px solid var(--border)",
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(idx)}
                      disabled={isUploading}
                      style={{
                        position: "absolute",
                        top: "-4px",
                        right: "-4px",
                        background: "#ef4444",
                        color: "#fff",
                        border: "none",
                        borderRadius: "50%",
                        width: "16px",
                        height: "16px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        fontSize: "10px",
                        padding: 0,
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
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
                placeholder="Describe your item in detail..."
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
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isUploading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isUploading}>
              {isUploading ? "Uploading & Publishing..." : "Publish Ad"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
