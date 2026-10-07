import React, { useState } from "react";

interface AdminLoginProps {
  onLoginSuccess: (token: string) => void;
  onBackToMarket: () => void;
}

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess, onBackToMarket }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || "Incorrect email or password");
      }

      const data = await response.json();
      onLoginSuccess(data.access_token);
    } catch (err: any) {
      setError(err.message || "Failed to connect to backend auth server.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f8fafc",
        fontFamily: "var(--font-sans)",
        padding: "16px",
      }}
    >
      <div
        className="admin-theme"
        style={{
          background: "#fff",
          border: "0.5px solid var(--border)",
          borderRadius: "12px",
          width: "100%",
          maxWidth: "400px",
          padding: "32px 24px",
          boxShadow: "0 4px 20px rgba(232, 68, 30, 0.05)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              background: "var(--brand)",
              borderRadius: "10px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "12px",
            }}
          >
            <i className="ti ti-lock" style={{ color: "#fff", fontSize: "22px" }} aria-hidden="true"></i>
          </div>
          <h3 style={{ fontSize: "20px", fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>
            QualityBei Admin Sign In
          </h3>
          <p style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "4px" }}>
            Enter credentials to access moderation control panel
          </p>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: "#fdecea",
              color: "#a32d2d",
              padding: "10px 12px",
              borderRadius: "6px",
              fontSize: "12px",
              fontWeight: 500,
              marginBottom: "16px",
              border: "0.5px solid #f8cdcd",
            }}
          >
            ⚠ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "6px" }}>
              Administrator Email
            </label>
            <input
              type="email"
              placeholder="e.g. admin@qualitybei.co.ke"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "0.5px solid var(--border)",
                borderRadius: "6px",
                fontSize: "13px",
                outline: "none",
                background: "var(--surface-0)",
                color: "var(--text-primary)",
              }}
            />
          </div>

          <div className="form-group" style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "6px" }}>
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "0.5px solid var(--border)",
                borderRadius: "6px",
                fontSize: "13px",
                outline: "none",
                background: "var(--surface-0)",
                color: "var(--text-primary)",
              }}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: "100%",
              backgroundColor: "var(--brand)",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              padding: "12px",
              fontSize: "14px",
              fontWeight: 600,
              cursor: isLoading ? "not-allowed" : "pointer",
              opacity: isLoading ? 0.8 : 1,
              transition: "background 0.2s",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
            }}
          >
            {isLoading ? (
              <>
                <i className="ti ti-loader ti-spin" style={{ animation: "spin 1s linear infinite" }}></i> Signing in...
              </>
            ) : (
              "Sign In to Admin Panel"
            )}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "20px", borderTop: "0.5px solid var(--border)", paddingTop: "16px" }}>
          <button
            onClick={onBackToMarket}
            style={{
              background: "none",
              border: "none",
              color: "var(--text-muted)",
              fontSize: "13px",
              fontWeight: 500,
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            ← Back to Storefront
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
