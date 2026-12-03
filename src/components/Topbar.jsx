function Topbar({ activeTab, profile, setMobileNavOpen, user, onLogout, onOpenAuth }) {
  // Get student initials for avatar (fallback to 'S' for Student or 'AD' for Admin)
  const displayName = (user && user.name) || profile.name || "";
  const initials = displayName
    ? displayName
        .trim()
        .split(" ")
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user?.role === "admin"
    ? "AD"
    : "S";

  return (
    <header className="topbar">
      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        {setMobileNavOpen && (
          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            ☰
          </button>
        )}
        <div>
          <div className="breadcrumb">CareerPilot / {activeTab}</div>
          <h2>{activeTab}</h2>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        {user ? (
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div className="profile">
              <div className="avatar">{initials}</div>
              <div className="profile-info">
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <strong>{user.name}</strong>
                  <span className={`topbar-role-badge ${user.role}`}>
                    {user.role === "admin" ? "ADMIN" : "STUDENT"}
                  </span>
                </div>
                <span>{profile.targetRole || user.email}</span>
              </div>
            </div>

            <button
              type="button"
              className="topbar-logout-btn"
              onClick={onLogout}
              title="Sign out of your CareerPilot account"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="topbar-login-btn"
            onClick={onOpenAuth}
          >
            Sign In / Register
          </button>
        )}
      </div>
    </header>
  );
}

export default Topbar;
