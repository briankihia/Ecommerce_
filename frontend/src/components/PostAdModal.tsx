import React, { useState, useEffect } from "react";
import type { Listing, Category } from "../types";
import { CATEGORIES } from "./CategoryBar";

interface PostAdModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddListing: (newListing: Listing) => Promise<void>;
  editingListing?: Listing | null;
  onEditListing?: (updatedListing: Listing) => Promise<void>;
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

import { API_URL } from "../config";

export const PostAdModal: React.FC<PostAdModalProps> = ({
  isOpen,
  onClose,
  onAddListing,
  editingListing = null,
  onEditListing,
}) => {
  const [title, setTitle] = useState("");
  const [priceInput, setPriceInput] = useState("");
  const [category, setCategory] = useState("Phones & Tablets");
  const [badge, setBadge] = useState<"New" | "Used" | "Refurb">("Used");
  const [locationKey, setLocationKey] = useState("Nairobi");
  const [specificLoc, setSpecificLoc] = useState("");
  const [sellerType, setSellerType] = useState<"Individual" | "Shop">("Individual");
  const [contact, setContact] = useState("");
  const [description, setDescription] = useState("");
  const [promoted, setPromoted] = useState(false);
  
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [apiCategories, setApiCategories] = useState<Category[]>([]);

  // Fetch categories on open
  useEffect(() => {
    if (isOpen) {
      const fetchCats = async () => {
        try {
          const response = await fetch(`${API_URL}/api/categories`);
          if (response.ok) {
            const data = await response.json();
            setApiCategories(data);
          }
        } catch (err) {
          console.warn("Failed to load categories in modal, fallback to static list:", err);
        }
      };
      fetchCats();
    }
  }, [isOpen]);

  // Reset or prefill fields on modal open
  useEffect(() => {
    if (isOpen) {
      if (editingListing) {
        setTitle(editingListing.title);
        const rawDigits = editingListing.price.replace(/[^0-9]/g, "");
        setPriceInput(rawDigits);
        setCategory(editingListing.category);
        setBadge(editingListing.badge);
        setLocationKey(editingListing.locationKey);
        setSpecificLoc(editingListing.loc);
        setSellerType(editingListing.sellerType);
        setContact(editingListing.contact || "");
        setDescription(editingListing.description || "");
        setPromoted(editingListing.promoted || false);
        setSelectedFiles([]);
        setPreviewUrls(editingListing.images || []);
      } else {
        setTitle("");
        setPriceInput("");
        setCategory("Phones & Tablets");
        setBadge("Used");
        setLocationKey("Nairobi");
        setSpecificLoc("");
        setSellerType("Individual");
        setContact("");
        setDescription("");
        setPromoted(false);
        setSelectedFiles([]);
        setPreviewUrls([]);
      }
      setIsUploading(false);
    }
  }, [isOpen, editingListing]);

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
    // Revoke the object URL to free memory if it was a blob URL
    if (previewUrls[index].startsWith("blob:")) {
      URL.revokeObjectURL(previewUrls[index]);
    }
    setPreviewUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !priceInput.trim()) {
      alert("Please fill in the title and price.");
      return;
    }

    if (!contact.trim()) {
      alert("Please enter the seller contact / WhatsApp phone number.");
      return;
    }

    setIsUploading(true);
    
    // Filter out existing HTTP or relative /static URLs that are preserved in previewUrls
    const existingUrls = previewUrls.filter((url) => url.startsWith("http") || url.startsWith("/static"));
    let uploadedUrls: string[] = [];

    // Upload new files first if any are selected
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
    const selectedCat = apiCategories.find(c => c.name === category);
    const emoji = selectedCat?.emoji || CATEGORY_EMOJIS[category] || "🏷️";
    
    let locText = specificLoc.trim();
    if (!locText) {
      locText = locationKey === "Nairobi" ? "CBD, NBI" : locationKey;
    } else if (locationKey === "Nairobi" && !locText.toUpperCase().includes("NBI")) {
      locText = `${locText}, NBI`;
    }

    const finalImages = [...existingUrls, ...uploadedUrls];

    try {
      if (editingListing) {
        const updatedListing: Listing = {
          ...editingListing,
          emoji,
          title,
          price: formattedPrice,
          priceVal: priceNum,
          loc: locText,
          locationKey,
          badge,
          promoted,
          category,
          sellerType,
          contact: contact.trim(),
          description,
          images: finalImages,
        };
        if (onEditListing) {
          await onEditListing(updatedListing);
        }
      } else {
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
          contact: contact.trim(),
          description,
          images: finalImages,
        };
        await onAddListing(newListing);
      }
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
          <h3>{editingListing ? "Edit Listing Details" : "Post New Listing"}</h3>
          <button className="modal-close" onClick={onClose} aria-label="Close modal">
            <i className="ti ti-x" aria-hidden="true"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ maxHeight: "480px", overflowY: "auto", paddingRight: "8px" }}>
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

            <div className="form-row">
              <div className="form-group col">
                <label htmlFor="price">Price (KSh)</label>
                <input
                  id="price"
                  type="text"
                  placeholder="e.g. 145000"
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  required
                />
              </div>

              <div className="form-group col">
                <label htmlFor="category">Category</label>
                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {(apiCategories.length > 0
                    ? apiCategories.filter(c => c.active && c.name !== "All").map(c => c.name)
                    : CATEGORIES.filter(c => c !== "All")
                  ).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group col">
                <label htmlFor="badge">Condition</label>
                <select
                  id="badge"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value as any)}
                >
                  <option value="New">New (Brand New)</option>
                  <option value="Used">Used (Second hand)</option>
                  <option value="Refurb">Refurbished</option>
                </select>
              </div>

              <div className="form-group col">
                <label htmlFor="sellerType">Seller Type</label>
                <select
                  id="sellerType"
                  value={sellerType}
                  onChange={(e) => setSellerType(e.target.value as any)}
                >
                  <option value="Individual">Individual</option>
                  <option value="Shop">Business Shop / Dealer</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group col">
                <label htmlFor="locationKey">Region/City</label>
                <select
                  id="locationKey"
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

              <div className="form-group col">
                <label htmlFor="specificLoc">Specific Area/Street</label>
                <input
                  id="specificLoc"
                  type="text"
                  placeholder="e.g. Westlands, Moi Avenue"
                  value={specificLoc}
                  onChange={(e) => setSpecificLoc(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="contact">
                Seller Contact / WhatsApp Phone <span style={{ color: "var(--brand)" }}>*</span>
              </label>
              <input
                id="contact"
                type="tel"
                placeholder="e.g. 0712 345 678 or +254 712 345 678"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Listing Description</label>
              <textarea
                id="description"
                placeholder="Describe your item details, accessories included, or contact notes..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>

            {/* Multiple Photos upload */}
            <div className="form-group">
              <label style={{ fontWeight: 600, display: "block", marginBottom: "6px" }}>
                Add Product Photos (Max 5)
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                style={{ display: "none" }}
                id="file-upload-input"
                disabled={previewUrls.length >= 5}
              />
              <label
                htmlFor="file-upload-input"
                className="btn btn-secondary"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  cursor: previewUrls.length >= 5 ? "not-allowed" : "pointer",
                  opacity: previewUrls.length >= 5 ? 0.6 : 1,
                  padding: "8px 12px",
                  fontSize: "12px",
                }}
              >
                <i className="ti ti-camera" aria-hidden="true"></i> Select Photo Files
              </label>

              {previewUrls.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    flexWrap: "wrap",
                    marginTop: "12px",
                  }}
                >
                  {previewUrls.map((url, index) => (
                    <div
                      key={index}
                      style={{
                        position: "relative",
                        width: "70px",
                        height: "70px",
                        borderRadius: "6px",
                        overflow: "hidden",
                        border: "1px solid var(--border)",
                      }}
                    >
                      <img
                        src={url.startsWith("/static") ? `${API_URL}${url}` : url}
                        alt={`preview-${index}`}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(index)}
                        style={{
                          position: "absolute",
                          top: "2px",
                          right: "2px",
                          width: "16px",
                          height: "16px",
                          borderRadius: "50%",
                          background: "rgba(239, 68, 68, 0.9)",
                          color: "#fff",
                          border: "none",
                          fontSize: "10px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="form-group checkbox-group" style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "12px" }}>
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
              {isUploading ? "Uploading & Saving..." : (editingListing ? "Save Changes" : "Publish Ad")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
