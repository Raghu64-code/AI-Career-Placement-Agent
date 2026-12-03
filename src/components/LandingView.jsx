function LandingView({ onOpenAuth, onSelectTab }) {
  return (
    <div className="feature-page landing-page">
      {/* HERO SECTION */}
      <div
        className="card"
        style={{
          background: "linear-gradient(135deg, #18251e 0%, #1e3a2b 100%)",
          color: "#ffffff",
          padding: "clamp(32px, 5vw, 56px) clamp(20px, 4vw, 44px)",
          borderRadius: "20px",
          border: "2px solid #18251e",
          boxShadow: "6px 6px 0 #354fda",
          marginBottom: "36px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div style={{ maxWidth: "720px", position: "relative", zIndex: 1 }}>
          <div
            style={{
              display: "inline-block",
              background: "#d9ff70",
              color: "#18251e",
              fontSize: "11.5px",
              fontWeight: 800,
              padding: "4px 12px",
              borderRadius: "999px",
              letterSpacing: "1px",
              textTransform: "uppercase",
              marginBottom: "16px",
              border: "1px solid #18251e",
            }}
          >
            AI-POWERED INTELLIGENT PLACEMENT ENGINE
          </div>

          <h1
            style={{
              font: "800 clamp(28px, 4.5vw, 42px) 'Space Grotesk', sans-serif",
              color: "#ffffff",
              lineHeight: 1.15,
              margin: "0 0 16px",
            }}
          >
            Supercharge Your Campus Placement & Career Trajectory
          </h1>

          <p
            style={{
              fontSize: "clamp(14px, 2vw, 16px)",
              color: "#cbd5e1",
              lineHeight: 1.6,
              margin: "0 0 28px",
            }}
          >
            CareerPilot empowers engineering and computer science students with private career
            roadmaps, objective skill gap analysis, and ATS-compliant single-column resume
            optimization.
          </p>

          <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", alignItems: "center" }}>
            <button
              type="button"
              className="primary-btn"
              style={{
                background: "#d9ff70",
                color: "#18251e",
                border: "2px solid #ffffff",
                boxShadow: "4px 4px 0 #ffffff",
                fontSize: "14.5px",
                padding: "12px 24px",
                margin: 0,
              }}
              onClick={() => onOpenAuth("register")}
            >
              🚀 Register as Student
            </button>

            <button
              type="button"
              className="secondary-btn"
              style={{
                background: "#ffffff",
                color: "#0f172a",
                border: "2px solid #ffffff",
                boxShadow: "4px 4px 0 rgba(0,0,0,0.3)",
                fontSize: "14.5px",
                padding: "12px 24px",
                margin: 0,
              }}
              onClick={() => onOpenAuth("login")}
            >
              🔑 Sign In to Workspace
            </button>

            <button
              type="button"
              style={{
                background: "transparent",
                color: "#d9ff70",
                border: "none",
                fontSize: "13px",
                fontWeight: 700,
                cursor: "pointer",
                padding: "8px 12px",
                textDecoration: "underline",
                textUnderlineOffset: "3px",
              }}
              onClick={() => onOpenAuth("login")}
            >
              🛡️ Admin Console Login
            </button>
          </div>
        </div>

        {/* DECORATIVE BADGE */}
        <div
          style={{
            position: "absolute",
            right: "-20px",
            bottom: "-20px",
            fontSize: "160px",
            opacity: 0.08,
            userSelect: "none",
            pointerEvents: "none",
          }}
        >
          🎓
        </div>
      </div>

      {/* PLATFORM FEATURES GRID */}
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ font: "700 24px 'Space Grotesk', sans-serif", margin: "0 0 8px" }}>
          Explore CareerPilot Capabilities
        </h2>
        <p style={{ color: "#64748b", margin: "0 0 24px", fontSize: "14px" }}>
          Everything you need to systematically bridge academic learning and high-impact placement offers.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "20px",
          }}
        >
          {[
            {
              icon: "👤",
              title: "Student Master Profile",
              desc: "8 structured sections covering education, categorized skills, projects, and verified credentials.",
              action: "Student Profile",
            },
            {
              icon: "⚡",
              title: "Objective Skill Gap Analysis",
              desc: "Proficiency-weighted analysis benchmarked directly against your chosen target job role.",
              action: "Skill Analysis",
            },
            {
              icon: "🗺️",
              title: "Phased Career Roadmaps",
              desc: "Step-by-step milestones with task tracking from foundational concepts to placement interview readiness.",
              action: "Career Roadmap",
            },
            {
              icon: "📄",
              title: "ATS-Compliant Resume Engine",
              desc: "Single-column standard layout designed for high parsing accuracy across Workday, Greenhouse, and Taleo.",
              action: "Resume Builder",
            },
            {
              icon: "🎯",
              title: "Interview Question Banks",
              desc: "High-frequency technical questions, model explanations, and personalized revision tracking.",
              action: "Interview Prep",
            },
            {
              icon: "💼",
              title: "Verified Placement Opportunities",
              desc: "Direct queries to verified job portals matching your exact role, location, and skills.",
              action: "Job Matches",
            },
          ].map((feat, idx) => (
            <div
              key={idx}
              className="card"
              style={{
                padding: "24px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                transition: "transform 0.18s ease, box-shadow 0.18s ease",
              }}
            >
              <div>
                <div style={{ fontSize: "32px", marginBottom: "12px" }}>{feat.icon}</div>
                <h3 style={{ font: "700 17px 'Space Grotesk', sans-serif", margin: "0 0 8px" }}>
                  {feat.title}
                </h3>
                <p style={{ fontSize: "13px", color: "#64748b", lineHeight: 1.5, margin: 0 }}>
                  {feat.desc}
                </p>
              </div>

              <div style={{ marginTop: "18px" }}>
                <button
                  type="button"
                  className="secondary-btn"
                  style={{ width: "100%", margin: 0, fontSize: "12.5px" }}
                  onClick={() => onSelectTab(feat.action)}
                >
                  Access {feat.title} →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECURITY & DATA ISOLATION GUARANTEE */}
      <div
        className="card"
        style={{
          background: "#ffffff",
          border: "1.5px solid #dce2e9",
          borderRadius: "14px",
          padding: "24px 28px",
          display: "flex",
          alignItems: "center",
          gap: "20px",
          flexWrap: "wrap",
        }}
      >
        <span style={{ fontSize: "36px" }}>🔒</span>
        <div style={{ flex: "1 1 300px" }}>
          <h4 style={{ margin: "0 0 4px", font: "700 15px 'Space Grotesk', sans-serif" }}>
            Strict Multi-User Isolation & Academic Integrity
          </h4>
          <p style={{ margin: 0, fontSize: "13px", color: "#64748b", lineHeight: 1.5 }}>
            CareerPilot enforces user-level cryptographic authentication via Gmail OTP. Every student
            retains isolated database ownership in MongoDB Atlas. Unauthenticated visitors cannot view or
            persist private career data.
          </p>
        </div>
        <button
          type="button"
          className="primary-btn"
          style={{ margin: 0, fontSize: "13px", whiteSpace: "nowrap" }}
          onClick={() => onOpenAuth("register")}
        >
          Create Free Account
        </button>
      </div>
    </div>
  );
}

export default LandingView;
