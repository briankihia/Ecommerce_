import React, { useState, useEffect } from "react";
import type { Order } from "../types";

interface MyOrdersModalProps {
  isOpen: boolean;
  onClose: () => void;
  userToken: string | null;
}

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export const MyOrdersModal: React.FC<MyOrdersModalProps> = ({
  isOpen,
  onClose,
  userToken,
}) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (isOpen && userToken) {
      const fetchMyOrders = async () => {
        setIsLoading(true);
        setErrorMsg("");
        try {
          const response = await fetch(`${API_URL}/api/orders/my`, {
            headers: {
              "Authorization": `Bearer ${userToken}`,
            },
          });
          
          if (response.status === 401) {
            setErrorMsg("Your session has expired. Please sign out and sign back in.");
            return;
          }
          if (!response.ok) {
            throw new Error("Failed to fetch your orders list");
          }
          
          const data = await response.json();
          console.log("[DEBUG MYORDERS CLIENT] Received orders array:", data);
          setOrders(Array.isArray(data) ? data : []);
        } catch (err: any) {
          setErrorMsg(err.message || "Failed to load orders");
        } finally {
          setIsLoading(false);
        }
      };

      fetchMyOrders();
    }
  }, [isOpen, userToken]);

  const handleCancelClick = async (orderId: number) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    try {
      const response = await fetch(`${API_URL}/api/orders/${orderId}/cancel`, {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${userToken}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to cancel order");
      }

      // Optimistically remove the order from the customer's view
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
    } catch (err: any) {
      alert(err.message || "Failed to cancel order");
    }
  };

  if (!isOpen) return null;

  const getStatusBadge = (statusStr: string) => {
    switch (statusStr) {
      case "Pending":
        return (
          <span
            style={{
              fontSize: "11px",
              padding: "4px 8px",
              borderRadius: "4px",
              fontWeight: 600,
              backgroundColor: "#fef3c7",
              color: "#d97706",
            }}
          >
            Pending Fulfillment
          </span>
        );
      case "Dispatched":
        return (
          <span
            style={{
              fontSize: "11px",
              padding: "4px 8px",
              borderRadius: "4px",
              fontWeight: 600,
              backgroundColor: "#dbeafe",
              color: "#2563eb",
            }}
          >
            Dispatched (In Transit)
          </span>
        );
      case "Delivered":
        return (
          <span
            style={{
              fontSize: "11px",
              padding: "4px 8px",
              borderRadius: "4px",
              fontWeight: 600,
              backgroundColor: "#d1fae5",
              color: "#059669",
            }}
          >
            ✓ Fulfilled (Delivered)
          </span>
        );
      case "Cancelled":
        return (
          <span
            style={{
              fontSize: "11px",
              padding: "4px 8px",
              borderRadius: "4px",
              fontWeight: 600,
              backgroundColor: "#fee2e2",
              color: "#dc2626",
            }}
          >
            Cancelled
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1100 }}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: "420px", padding: "28px", maxHeight: "90vh", overflowY: "auto" }}
      >
        <div className="modal-header" style={{ marginBottom: "16px", borderBottom: "none", paddingBottom: 0 }}>
          <h3 className="modal-title" style={{ fontSize: "18px", fontWeight: 700 }}>
            My Orders Log
          </h3>
          <button className="modal-close" onClick={onClose} aria-label="Close modal">
            <i className="ti ti-x" aria-hidden="true"></i>
          </button>
        </div>

        {errorMsg && (
          <div
            style={{
              backgroundColor: "#fee2e2",
              color: "#991b1b",
              fontSize: "12px",
              padding: "10px 12px",
              borderRadius: "6px",
              marginBottom: "14px",
              fontWeight: 500,
              border: "0.5px solid #fecaca",
            }}
          >
            ⚠ {errorMsg}
          </div>
        )}

        {isLoading ? (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <div
              style={{
                width: "24px",
                height: "24px",
                border: "3px solid #1a7f4b",
                borderTopColor: "transparent",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
                margin: "0 auto 10px auto",
              }}
            ></div>
            <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>Fetching orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 0", color: "var(--text-muted)" }}>
            <i className="ti ti-package-off" style={{ fontSize: "36px", marginBottom: "10px", display: "block" }}></i>
            <p style={{ fontSize: "13px" }}>You haven't placed any orders yet.</p>
          </div>
        ) : (
          <div style={{ maxHeight: "360px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "12px", paddingRight: "4px" }}>
            {orders.map((order) => (
              <div
                key={order.id}
                style={{
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  padding: "14px",
                  background: "var(--surface-0)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-secondary)" }}>
                    Order #{order.id}
                  </span>
                  {getStatusBadge(order.status)}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      background: "var(--surface-1)",
                      padding: "8px 12px",
                      borderRadius: "6px",
                      border: "0.5px solid var(--border)",
                    }}
                  >
                    <span style={{ fontSize: "20px" }}>{order.listing_emoji || "📦"}</span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-primary)" }}>
                        {order.listing_title || "Product Listing Reference"}
                      </div>
                      <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                        Listing ID: {order.listing_id}
                      </div>
                    </div>
                  </div>

                  <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                    <strong>Address:</strong> {order.delivery_address}
                  </div>
                  {order.delivery_notes && (
                    <div style={{ fontSize: "11px", fontStyle: "italic", color: "var(--text-muted)" }}>
                      <strong>Notes:</strong> {order.delivery_notes}
                    </div>
                  )}
                </div>

                <div
                  style={{
                    fontSize: "11px",
                    color: "var(--text-muted)",
                    borderTop: "0.5px solid var(--border)",
                    paddingTop: "10px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span>Placed on {new Date(order.created_at).toLocaleDateString()}</span>
                  {order.status !== "Delivered" && (
                    <button
                      onClick={() => handleCancelClick(order.id)}
                      style={{
                        padding: "4px 8px",
                        fontSize: "11px",
                        background: "#fff",
                        border: "1px solid #ef4444",
                        color: "#ef4444",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontWeight: 600,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "#fee2e2";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "#fff";
                      }}
                    >
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="modal-footer" style={{ borderTop: "none", paddingTop: "12px", marginTop: "16px" }}>
          <button className="btn btn-secondary" style={{ width: "100%" }} onClick={onClose}>
            Close Window
          </button>
        </div>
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
