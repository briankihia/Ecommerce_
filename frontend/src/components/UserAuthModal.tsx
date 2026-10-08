import React, { useState, useEffect } from "react";

interface UserAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (token: string, email: string) => void;
}

import { API_URL, GOOGLE_CLIENT_ID, safeFetchJson } from "../config";

export const UserAuthModal: React.FC<UserAuthModalProps> = ({
  isOpen,
  onClose,
  onAuthSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [googleEmail, setGoogleEmail] = useState("");
  
  const [showGooglePrompt, setShowGooglePrompt] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Initialize official Google Sign-In SDK if Client ID is configured
  useEffect(() => {
    if (isOpen && GOOGLE_CLIENT_ID) {
      const initGoogleSDK = () => {
        try {
          const g = (window as any).google;
          if (g?.accounts?.id) {
            g.accounts.id.initialize({
              client_id: GOOGLE_CLIENT_ID,
              callback: handleGoogleCredentialResponse,
              auto_select: false,
              cancel_on_tap_outside: true,
            });
            // Ensure DOM element is ready before rendering button
            setTimeout(() => {
              const btnContainer = document.getElementById("google-gsi-signin-btn");
              if (btnContainer) {
                btnContainer.innerHTML = "";
                g.accounts.id.renderButton(
                  btnContainer,
                  { 
                    theme: "outline", 
                    size: "large", 
                    width: 324,
                    text: "signin_with",
                    shape: "rectangular"
                  }
                );
              }
            }, 60);
          }
        } catch (err) {
          console.error("Failed to render Google Sign-In button:", err);
        }
      };

      // Check if GSI script is loaded, otherwise dynamically attach it
      if ((window as any).google?.accounts?.id) {
        initGoogleSDK();
      } else {
        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.onload = initGoogleSDK;
        document.body.appendChild(script);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleGoogleCredentialResponse = async (response: any) => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      // Send signed Google JWT to backend verification endpoint
      const res = await fetch(`${API_URL}/api/auth/google`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token: response.credential }),
      });

      const data = await safeFetchJson<{ access_token: string; token_type: string }>(res);

      // Fetch user profile to retrieve the verified email address
      const meRes = await fetch(`${API_URL}/api/auth/me`, {
        headers: {
          "Authorization": `Bearer ${data.access_token}`,
        },
      });
      const meData = await safeFetchJson<{ email: string }>(meRes);

      onAuthSuccess(data.access_token, meData.email);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Google Authentication failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleNormalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    const endpoint = activeTab === "signin" ? "/api/auth/login" : "/api/auth/register";

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || "Authentication failed");
      }

      const data = await response.json();
      onAuthSuccess(data.access_token, email);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to authenticate. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!googleEmail) return;

    setIsLoading(true);
    setErrorMsg("");

    try {
      // Simulated legacy endpoint (if key is missing, this matches local mock email submit)
      const response = await fetch(`${API_URL}/api/auth/google`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token: googleEmail }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || "Google authentication failed");
      }

      const data = await response.json();
      onAuthSuccess(data.access_token, googleEmail);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Google Authentication failed.");
    } finally {
      setIsLoading(false);
      setShowGooglePrompt(false);
    }
  };

  const triggerMockGoogle = () => {
    setGoogleEmail("google_user@gmail.com");
    setShowGooglePrompt(true);
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1100 }}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: "380px", padding: "28px", maxHeight: "90vh", overflowY: "auto" }}
      >
        <div className="modal-header" style={{ marginBottom: "16px", borderBottom: "none", paddingBottom: 0 }}>
          <h3 className="modal-title" style={{ fontSize: "18px", fontWeight: 700 }}>
            {showGooglePrompt ? "Sign in with Google" : "Account Authentication"}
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

        {showGooglePrompt ? (
          <form onSubmit={handleGoogleSubmit}>
            <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginBottom: "14px", lineHeight: "1.4" }}>
              To simulate Google OAuth integration, enter your Google account email below:
            </p>
            <div className="form-group" style={{ marginBottom: "16px" }}>
              <label>Google Email Address</label>
              <input
                type="email"
                placeholder="e.g. brian.kiama@gmail.com"
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "10px",
                  border: "1px solid var(--border)",
                  borderRadius: "6px",
                  fontSize: "13px",
                }}
              />
            </div>
            <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ flex: 1, padding: "10px" }}
                onClick={() => setShowGooglePrompt(false)}
              >
                Back
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ flex: 1, padding: "10px", background: "#4285F4", borderColor: "#4285F4", color: "#fff" }}
                disabled={isLoading}
              >
                {isLoading ? "Signing in..." : "Google Authenticate"}
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Tabs */}
            <div
              style={{
                display: "flex",
                background: "var(--surface-1)",
                borderRadius: "8px",
                padding: "4px",
                marginBottom: "20px",
              }}
            >
              <button
                type="button"
                style={{
                  flex: 1,
                  background: activeTab === "signin" ? "#fff" : "none",
                  border: "none",
                  borderRadius: "6px",
                  padding: "8px 0",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                  boxShadow: activeTab === "signin" ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
                  color: activeTab === "signin" ? "var(--brand-dark)" : "var(--text-secondary)",
                }}
                onClick={() => setActiveTab("signin")}
              >
                Sign In
              </button>
              <button
                type="button"
                style={{
                  flex: 1,
                  background: activeTab === "signup" ? "#fff" : "none",
                  border: "none",
                  borderRadius: "6px",
                  padding: "8px 0",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                  boxShadow: activeTab === "signup" ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
                  color: activeTab === "signup" ? "var(--brand-dark)" : "var(--text-secondary)",
                }}
                onClick={() => setActiveTab("signup")}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleNormalSubmit}>
              <div className="form-group" style={{ marginBottom: "12px" }}>
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="e.g. customer@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: "20px" }}>
                <label>Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="btn btn-primary"
                style={{
                  width: "100%",
                  padding: "12px",
                  fontWeight: 600,
                  marginBottom: "16px",
                }}
              >
                {isLoading ? "Processing..." : activeTab === "signin" ? "Sign In" : "Register Account"}
              </button>
            </form>

            <div style={{ position: "relative", textAlign: "center", marginBottom: "16px" }}>
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: "50%",
                  borderBottom: "1px solid var(--border)",
                  zIndex: 1,
                }}
              ></span>
              <span
                style={{
                  position: "relative",
                  background: "#fff",
                  padding: "0 10px",
                  fontSize: "11px",
                  color: "var(--text-muted)",
                  zIndex: 2,
                  textTransform: "uppercase",
                  fontWeight: 600,
                }}
              >
                Or Continue With
              </span>
            </div>

            {/* Google Sign In Area */}
            {GOOGLE_CLIENT_ID ? (
              <div style={{ display: "flex", justifyContent: "center", width: "100%", marginTop: "8px" }}>
                <div id="google-gsi-signin-btn" style={{ minHeight: "40px" }}></div>
              </div>
            ) : (
              <button
                onClick={triggerMockGoogle}
                style={{
                  width: "100%",
                  background: "#fff",
                  border: "1px solid var(--border)",
                  borderRadius: "6px",
                  padding: "10px",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  color: "var(--text-primary)",
                  transition: "background 0.2s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#f8fafc")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "#fff")}
              >
                <svg width="18" height="18" viewBox="0 0 18 18">
                  <path
                    fill="#4285F4"
                    d="M17.64 9.2c0-.63-.06-1.25-.16-1.84H9v3.47h4.84c-.21 1.12-.84 2.07-1.79 2.7v2.24h2.9c1.69-1.55 2.69-3.85 2.69-6.57z"
                  />
                  <path
                    fill="#34A853"
                    d="M9 18c2.43 0 4.47-.8 5.96-2.23l-2.91-2.24c-.8.54-1.84.87-3.05.87-2.35 0-4.33-1.59-5.05-3.73H.95v2.3C2.43 15.89 5.5 18 9 18z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M3.95 10.67A5.4 5.4 0 0 1 3.6 9c0-.58.1-1.16.27-1.67V5.03H.95A8.99 8.99 0 0 0 0 9c0 1.41.33 2.76.95 3.97l3-2.3z"
                  />
                  <path
                    fill="#EA4335"
                    d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.59C13.47.89 11.43 0 9 0 5.5 0 2.43 2.11.95 5.03l3 2.3c.72-2.14 2.7-3.75 5.05-3.75z"
                  />
                </svg>
                Google Account
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};
