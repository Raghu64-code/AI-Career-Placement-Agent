function AuthGate({ tabName, onOpenAuth, onGoHome }) {
  return (
    <div className="feature-page" style={{ maxWidth: "680px", margin: "40px auto" }}>
      <div
        className="card"
        style={{
          padding: "48px 36px",
          textAlign: "center",
          border: "2px solid #18251e",
          boxShadow: "6px 6px 0 #18251e",
          borderRadius: "16px",
          background: "#ffffff",
        }}
      >
        <div
          style={{
            width: "64px",
            height: "64px",
            margin: "0 auto 18px",
            background: "#eff6ff",
            border: "1.5px solid #354fda",
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            fontSize: "28px",
          }}
        >
          🔒
        </div>

        <div
          style={{
            display: "inline-block",
            background: "#fee2e2",
            color: "#991b1b",
            fontSize: "11px",
            fontWeight: 800,
            padding: "3px 10px",
            borderRadius: "999px",
            letterSpacing: "0.5px",
            marginBottom: "12px",
            border: "1px solid #fca5a5",
          }}
        >
          AUTHENTICATION REQUIRED
        </div>

        <h2
          style={{
            font: "700 24px 'Space Grotesk', sans-serif",
            margin: "0 0 10px",
            color: "#0f172a",
          }}
        >
          {tabName} is a Protected Workspace
        </h2>

        <p
          style={{
            fontSize: "14px",
            color: "#64748b",
            lineHeight: 1.6,
            maxWidth: "480px",
            margin: "0 auto 24px",
          }}
        >
          To protect student privacy and ensure data integrity, access to {tabName} requires an active
          verified CareerPilot account. Unauthenticated visitors cannot view or save student records.
        </p>

        <div
          style={{
            display: "flex",
            gap: "12px",
            justifyContent: "center",
            flexWrap: "wrap",
            marginBottom: "20px",
          }}
        >
          <button
            type="button"
            className="primary-btn"
            style={{ margin: 0, padding: "12px 24px", fontSize: "14px" }}
            onClick={() => onOpenAuth("login")}
          >
            🔑 Sign In to Student Account
          </button>

          <button
            type="button"
            className="secondary-btn"
            style={{ margin: 0, padding: "12px 24px", fontSize: "14px" }}
            onClick={() => onOpenAuth("register")}
          >
            🚀 Register as New Student
          </button>
        </div>

        <div>
          <button
            type="button"
            style={{
              background: "none",
              border: "none",
              color: "#64748b",
              fontSize: "13px",
              cursor: "pointer",
              textDecoration: "underline",
              padding: "6px",
            }}
            onClick={onGoHome}
          >
            ← Back to Public Overview
          </button>
        </div>
      </div>
    </div>
  );
}

export default AuthGate;
