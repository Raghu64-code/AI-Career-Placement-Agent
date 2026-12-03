function Sidebar({ activeTab, setActiveTab, mobileNavOpen, setMobileNavOpen, user }) {
  const menuItems = [
    { name: "Overview", icon: "🌐", public: true },
    { name: "Dashboard", icon: "📊", protected: true },
    { name: "Student Profile", icon: "👤", protected: true },
    { name: "Career Roadmap", icon: "🗺️", protected: true },
    { name: "Skill Analysis", icon: "⚡", protected: true },
    { name: "Resume Builder", icon: "📄", protected: true },
    { name: "Interview Prep", icon: "🎯", protected: true },
    { name: "Job Matches", icon: "💼", protected: true },
  ];

  // If authenticated user is an administrator, display Admin Console in navigation
  if (user && user.role === "admin") {
    menuItems.push({ name: "Admin Console", icon: "🛡️", protected: true });
  }

  const handleSelectTab = (tabName) => {
    setActiveTab(tabName);
    if (setMobileNavOpen) {
      setMobileNavOpen(false);
    }
  };

  return (
    <>
      {mobileNavOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside className={`sidebar ${mobileNavOpen ? "mobile-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">CP</div>
          <div>
            <h2>CareerPilot</h2>
            <p>Career & Placement Platform</p>
          </div>
          {setMobileNavOpen && (
            <button
              type="button"
              className="mobile-close-btn"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close Navigation"
            >
              ✕
            </button>
          )}
        </div>

        <div className="menu-label">
          {user ? (user.role === "admin" ? "ADMIN WORKSPACE" : "STUDENT WORKSPACE") : "PUBLIC PORTAL"}
        </div>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item.name}
              type="button"
              className={`nav-item ${activeTab === item.name ? "active" : ""}`}
              onClick={() => handleSelectTab(item.name)}
              style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span>{item.icon}</span>
                <span>{item.name}</span>
              </div>
              {!user && item.protected && (
                <span
                  style={{
                    fontSize: "11px",
                    opacity: 0.65,
                    background: "rgba(0,0,0,0.2)",
                    padding: "2px 6px",
                    borderRadius: "4px",
                  }}
                  title="Authentication Required"
                >
                  🔒
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="version">CareerPilot Platform • v1.0</div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
