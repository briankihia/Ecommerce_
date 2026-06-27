import React, { useState } from "react";
import type { Listing } from "../types";

interface OrderPlacementModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: Listing | null;
  onSubmitOrder: (orderDetails: {
    customer_name: string;
    customer_phone: string;
    delivery_address: string;
    delivery_notes: string;
  }) => Promise<void>;
}

export const OrderPlacementModal: React.FC<OrderPlacementModalProps> = ({
  isOpen,
  onClose,
  listing,
  onSubmitOrder,
}) => {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen || !listing) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg("");

    try {
      await onSubmitOrder({
        customer_name: customerName,
        customer_phone: customerPhone,
        delivery_address: deliveryAddress,
        delivery_notes: deliveryNotes,
      });
      setIsSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to place order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setCustomerName("");
    setCustomerPhone("");
    setDeliveryAddress("");
    setDeliveryNotes("");
    setIsSuccess(false);
    setErrorMsg("");
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={handleReset}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: "420px", padding: "24px", maxHeight: "90vh", overflowY: "auto" }}
      >
        <div className="modal-header" style={{ marginBottom: "16px", borderBottom: "none", paddingBottom: 0 }}>
          <h3 className="modal-title" style={{ fontSize: "18px", fontWeight: 700 }}>
            {isSuccess ? "Order Placed! 🎉" : "Place Order (Pay on Delivery)"}
          </h3>
          <button className="modal-close" onClick={handleReset} aria-label="Close modal">
            <i className="ti ti-x" aria-hidden="true"></i>
          </button>
        </div>

        {isSuccess ? (
          <div style={{ textAlign: "center", padding: "12px 0" }}>
            <div
              style={{
                width: "56px",
                height: "56px",
                background: "#e8f5ee",
                color: "#1a7f4b",
                borderRadius: "50%",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                marginBottom: "16px",
              }}
            >
              ✓
            </div>
            <p style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-primary)", margin: "0 0 8px" }}>
              Thank you, {customerName}!
            </p>
            <p style={{ fontSize: "13px", color: "var(--text-secondary)", margin: "0 0 20px", lineHeight: "1.4" }}>
              Your order for <strong>{listing.title}</strong> has been successfully placed. We will contact you at <strong>{customerPhone}</strong> to arrange dispatch. Payment will be collected on delivery.
            </p>
            <button
              onClick={handleReset}
              className="btn btn-primary"
              style={{ width: "100%", padding: "10px" }}
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {errorMsg && (
              <div
                style={{
                  backgroundColor: "#fee2e2",
                  color: "#991b1b",
                  fontSize: "12px",
                  padding: "8px 12px",
                  borderRadius: "6px",
                  marginBottom: "14px",
                  fontWeight: 500,
                }}
              >
                ⚠ {errorMsg}
              </div>
            )}

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                background: "var(--surface-1)",
                padding: "8px 12px",
                borderRadius: "6px",
                marginBottom: "16px",
                border: "0.5px solid var(--border)",
              }}
            >
              <span style={{ fontSize: "20px" }}>{listing.emoji}</span>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "var(--text-primary)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {listing.title}
                </div>
                <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--brand)" }}>
                  {listing.price}
                </div>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: "12px" }}>
              <label>Your Full Name</label>
              <input
                type="text"
                placeholder="e.g. Brian Kiama"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: "12px" }}>
              <label>Phone Number (for Delivery Confirmation)</label>
              <input
                type="tel"
                placeholder="e.g. 0712345678"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: "12px" }}>
              <label>Delivery Address / Location</label>
              <input
                type="text"
                placeholder="e.g. Apartment 4B, Wood Avenue, Kilimani"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: "20px" }}>
              <label>Special Instructions / Notes (Optional)</label>
              <textarea
                placeholder="e.g. Call before delivery, drop at receptionist, etc."
                value={deliveryNotes}
                onChange={(e) => setDeliveryNotes(e.target.value)}
                rows={2}
                style={{
                  width: "100%",
                  border: "1px solid var(--border)",
                  borderRadius: "6px",
                  padding: "8px 10px",
                  fontSize: "13px",
                  outline: "none",
                  resize: "vertical",
                  background: "var(--surface-0)",
                  color: "var(--text-primary)",
                }}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary"
              style={{
                width: "100%",
                padding: "12px",
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
              }}
            >
              {isSubmitting ? (
                <>
                  <i className="ti ti-loader ti-spin" style={{ animation: "spin 1s linear infinite" }}></i> Placing order...
                </>
              ) : (
                "Confirm Cash-on-Delivery Order"
              )}
            </button>
          </form>
        )}
      </div>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
