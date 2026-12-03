import { useState } from "react";

function JobMatchesView({ profile, setActiveTab }) {
  const currentRole = profile.targetRole || "";
  const [selectedLocation, setSelectedLocation] = useState(profile.preferredLocation || "All India / Remote");
  const [workArrangement, setWorkArrangement] = useState(profile.workArrangement || "Flexible");
  const [imgError, setImgError] = useState({});

  // Real-world search queries tailored strictly to the student's saved target role and preferences
  const roleTerm = currentRole || "Software Developer";
  const locationTerm = selectedLocation === "All India / Remote" ? "India" : selectedLocation;
  const arrangementTerm = workArrangement === "Remote" ? "remote" : "";

  const encodedRole = encodeURIComponent(`${roleTerm} fresher ${arrangementTerm}`.trim());
  const encodedLoc = encodeURIComponent(locationTerm);
  const cleanRoleSlug = roleTerm.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "software-engineer";
  const cleanLocSlug = locationTerm.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "india";

  const portals = [
    {
      id: "linkedin",
      name: "LinkedIn Jobs",
      category: "Professional Network",
      categoryColor: "#e0f2fe",
      categoryTextColor: "#0369a1",
      logo: "/portal-logos/linkedin.svg",
      fallbackInitial: "in",
      fallbackBg: "#0A66C2",
      description: `Explore entry-level roles, graduate trainee alerts, and alumni connections for ${roleTerm} roles in ${locationTerm}.`,
      tags: ["Entry-Level", "Campus Drives", "Alumni Referral", "Networking"],
      url: `https://www.linkedin.com/jobs/search/?keywords=${encodedRole}&location=${encodedLoc}&f_E=1%2C2`,
    },
    {
      id: "naukri",
      name: "Naukri.com",
      category: "National Job Portal",
      categoryColor: "#e0f2fe",
      categoryTextColor: "#0284c7",
      logo: "/portal-logos/naukri.svg",
      fallbackInitial: "N",
      fallbackBg: "#0078DB",
      description: `India's premier placement platform featuring campus freshers drives, MNC hiring, and verified tech vacancies.`,
      tags: ["Fresher Openings", "Campus Hiring", "IT Services", "Top MNCs"],
      url: `https://www.naukri.com/${cleanRoleSlug}-jobs-in-${cleanLocSlug}`,
    },
    {
      id: "indeed",
      name: "Indeed Jobs",
      category: "Global Search Engine",
      categoryColor: "#ede9fe",
      categoryTextColor: "#6d28d9",
      logo: "/portal-logos/indeed.svg",
      fallbackInitial: "ind",
      fallbackBg: "#2164f3",
      description: `Aggregated employment listings with salary transparency, applicant insights, and direct employer applications.`,
      tags: ["Salary Insights", "Direct Apply", "Remote / Hybrid", "Fast Track"],
      url: `https://www.indeed.com/jobs?q=${encodedRole}&l=${encodedLoc}`,
    },
    {
      id: "wellfound",
      name: "Wellfound (AngelList)",
      category: "Startup Ecosystem",
      categoryColor: "#fee2e2",
      categoryTextColor: "#b91c1c",
      logo: "/portal-logos/wellfound.svg",
      fallbackInitial: "W:",
      fallbackBg: "#ff3e41",
      description: `High-growth tech startups, early-stage ventures, and equity-backed developer and product opportunities.`,
      tags: ["High-Growth Startups", "Seed & Series A", "Engineering", "Founder Contact"],
      url: `https://wellfound.com/jobs?role=${encodeURIComponent(roleTerm)}`,
    },
  ];

  return (
    <div className="feature-page">
      <div className="eyebrow">CAREER OPPORTUNITIES & PLACEMENT SEARCH</div>
      <h1>Placement & Job Discovery</h1>
      <p className="feature-intro">
        Explore legitimate job openings matched to your saved target role:{" "}
        <strong>{currentRole || "Selected in Student Profile"}</strong>.
      </p>

      {/* SINGLE SOURCE OF TRUTH ROLE DISPLAY */}
      <div
        className="panel"
        style={{
          maxWidth: "1040px",
          display: "flex",
          gap: "15px",
          flexWrap: "wrap",
          alignItems: "center",
          margin: "20px 0 25px",
        }}
      >
        <div style={{ flex: "1 1 240px" }}>
          <label style={{ fontSize: "11px", fontWeight: "700", display: "block", marginBottom: "6px" }}>
            Target Career Role (from Student Profile):
          </label>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "10px 12px",
              borderRadius: "5px",
              border: "1px solid #d8dccd",
              background: "#fffef9",
            }}
          >
            <strong style={{ fontSize: "13px", color: currentRole ? "#354fda" : "#747e70" }}>
              {currentRole || "No Target Role Selected"}
            </strong>
            <button
              type="button"
              className="text-action"
              onClick={() => setActiveTab("Student Profile")}
              style={{ fontSize: "11px", fontWeight: "700", whiteSpace: "nowrap" }}
            >
              Change in Profile →
            </button>
          </div>
        </div>

        <div style={{ flex: "1 1 200px" }}>
          <label style={{ fontSize: "11px", fontWeight: "700", display: "block", marginBottom: "6px" }}>
            Location Preference:
          </label>
          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            style={{ width: "100%", padding: "10px", borderRadius: "5px", border: "1px solid #d8dccd" }}
          >
            <option value="All India / Remote">All India / Remote</option>
            <option value="Bangalore">Bengaluru</option>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Pune">Pune</option>
            <option value="Noida">Noida / Delhi NCR</option>
          </select>
        </div>

        <div style={{ flex: "1 1 180px" }}>
          <label style={{ fontSize: "11px", fontWeight: "700", display: "block", marginBottom: "6px" }}>
            Work Arrangement:
          </label>
          <select
            value={workArrangement}
            onChange={(e) => setWorkArrangement(e.target.value)}
            style={{ width: "100%", padding: "10px", borderRadius: "5px", border: "1px solid #d8dccd" }}
          >
            <option value="Flexible">Flexible / Open</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
          </select>
        </div>
      </div>

      {!currentRole ? (
        <div className="panel" style={{ padding: "30px", textAlign: "center", margin: "20px 0", maxWidth: "1040px" }}>
          <div style={{ fontSize: "28px", marginBottom: "10px" }}>💼</div>
          <h3 style={{ margin: "0 0 8px" }}>Please Select a Target Role in Profile</h3>
          <p style={{ color: "#666", fontSize: "12px", maxWidth: "450px", margin: "0 auto 15px" }}>
            Open your Student Profile to set your target job role. This generates role-specific job search queries
            and prepares your live placement discovery.
          </p>
          <button
            type="button"
            className="primary-btn"
            style={{ marginTop: 0 }}
            onClick={() => setActiveTab("Student Profile")}
          >
            Go to Student Profile <span>→</span>
          </button>
        </div>
      ) : (
        <>
          {/* TRANSPARENCY NOTICE */}
          <div
            style={{
              maxWidth: "1040px",
              padding: "16px 20px",
              borderRadius: "8px",
              background: "#f4f6ea",
              border: "1px solid #d8dfcb",
              marginBottom: "25px",
              fontSize: "12px",
              color: "#354f36",
              lineHeight: "1.7",
            }}
          >
            <div style={{ fontWeight: "700", marginBottom: "4px" }}>
              📌 Transparency & Platform Integration Notice:
            </div>
            <div>
              <strong>1. External Placement Portals (Active):</strong> The visual cards below generate authentic, pre-filtered search queries for <strong>{currentRole}</strong> ({selectedLocation}, {workArrangement}) directly on official job platforms.
              <br />
              <strong>2. Verified Live Job API Feed (Scheduled for Phase 5):</strong> Direct backend job API aggregation (via Adzuna / Remotive REST endpoints) connects in Phase 5. No fabricated vacancies or dummy companies are displayed.
            </div>
          </div>

          {/* VERIFIED SEARCH PORTAL VISUAL CARDS GRID */}
          <h3 style={{ fontSize: "16px", marginBottom: "16px" }}>Verified Placement Portals & Search Channels</h3>
          
          <div className="portal-card-grid">
            {portals.map((portal) => (
              <a
                key={portal.id}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="portal-card"
                title={`Search ${portal.name} for ${roleTerm} opportunities`}
              >
                <div>
                  <div className="portal-card-header">
                    <div className="portal-logo-container">
                      {imgError[portal.id] ? (
                        <div
                          className="portal-fallback-avatar"
                          style={{ background: portal.fallbackBg }}
                          aria-label={portal.name}
                        >
                          {portal.fallbackInitial}
                        </div>
                      ) : (
                        <img
                          src={portal.logo}
                          alt={`${portal.name} logo`}
                          className="portal-logo-img"
                          onError={() => setImgError((prev) => ({ ...prev, [portal.id]: true }))}
                        />
                      )}
                    </div>
                    <span
                      className="portal-badge"
                      style={{
                        background: portal.categoryColor,
                        color: portal.categoryTextColor,
                      }}
                    >
                      {portal.category}
                    </span>
                  </div>

                  <div className="portal-card-body">
                    <h3>{portal.name}</h3>
                    <p className="portal-card-description">{portal.description}</p>
                    <div className="portal-tags-row">
                      {portal.tags.map((tag, idx) => (
                        <span key={idx} className="portal-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="portal-card-footer">
                  <div className="portal-query-meta" title={`${roleTerm} • ${locationTerm}`}>
                    🔍 {roleTerm} • {locationTerm}
                  </div>
                  <span className="portal-action-btn">
                    Search Openings <span>↗</span>
                  </span>
                </div>
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default JobMatchesView;
