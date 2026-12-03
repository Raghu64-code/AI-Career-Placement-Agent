import { useState, useEffect, useCallback } from "react";
import { adminApi } from "../services/api";

function AdminView() {
  const [metrics, setMetrics] = useState(null);
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, pages: 1 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  // Audit modal state
  const [auditStudent, setAuditStudent] = useState(null);
  const [auditLoading, setAuditLoading] = useState(false);

  // Load overview metrics
  const fetchOverview = async () => {
    try {
      const res = await adminApi.getOverview();
      if (res.success) {
        setMetrics(res.metrics);
      }
    } catch (err) {
      console.error("[Admin] Failed to load overview:", err);
      setActionError(err.message || "Failed to load admin metrics.");
    }
  };

  // Load students list
  const fetchStudents = useCallback(async (page = 1) => {
    setTableLoading(true);
    try {
      const res = await adminApi.getStudents({
        search,
        page,
        limit: 15,
        status: statusFilter,
      });
      if (res.success) {
        setStudents(res.students);
        setPagination(res.pagination);
      }
    } catch (err) {
      console.error("[Admin] Failed to load students:", err);
      setActionError(err.message || "Failed to load students roster.");
    } finally {
      setTableLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await fetchOverview();
      await fetchStudents(1);
      setLoading(false);
    };
    init();
  }, [fetchStudents]);

  // Handle toggling account status
  const handleToggleStatus = async (studentId, currentStatus) => {
    setActionError("");
    setActionSuccess("");
    try {
      const res = await adminApi.toggleStudentStatus(studentId);
      if (res.success) {
        setActionSuccess(res.message);
        // Refresh local student record
        setStudents((prev) =>
          prev.map((s) =>
            s._id === studentId ? { ...s, isActive: !currentStatus } : s
          )
        );
        // Refresh metrics
        fetchOverview();
        setTimeout(() => setActionSuccess(""), 3500);
      }
    } catch (err) {
      setActionError(err.message || "Failed to update account status.");
      setTimeout(() => setActionError(""), 4000);
    }
  };

  // Handle opening student audit details modal
  const handleOpenAudit = async (studentId) => {
    setAuditLoading(true);
    setAuditStudent(null);
    try {
      const res = await adminApi.getStudentDetails(studentId);
      if (res.success) {
        setAuditStudent(res);
      }
    } catch (err) {
      setActionError(err.message || "Could not retrieve student audit details.");
    } finally {
      setAuditLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="feature-page">
        <div className="loading-card">
          <div className="spinner"></div>
          <p>Loading CareerPilot Administrative Console...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="feature-page">
      <div className="eyebrow">ADMINISTRATIVE CONSOLE</div>
      <h1>Platform Management & Analytics</h1>
      <p className="feature-intro">
        Monitor verified student accounts, registration velocity, target role distributions, and manage access permissions.
      </p>

      {/* Action alerts */}
      {actionError && (
        <div className="auth-alert error-alert" style={{ marginBottom: "20px" }}>
          <span>⚠️</span>
          <span>{actionError}</span>
        </div>
      )}

      {actionSuccess && (
        <div className="auth-alert success-alert" style={{ marginBottom: "20px" }}>
          <span>✅</span>
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* 1. AGGREGATE METRIC TILES */}
      {metrics && (
        <div className="stats-row" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
          <div className="stat-card">
            <span className="stat-label">TOTAL STUDENTS</span>
            <div className="stat-val">{metrics.totalStudents}</div>
            <span className="stat-sub">Registered accounts</span>
          </div>

          <div className="stat-card">
            <span className="stat-label">EMAIL VERIFIED</span>
            <div className="stat-val" style={{ color: "#2563eb" }}>
              {metrics.verifiedStudents}
            </div>
            <span className="stat-sub">
              {metrics.totalStudents > 0
                ? `${Math.round((metrics.verifiedStudents / metrics.totalStudents) * 100)}% verified`
                : "No data"}
            </span>
          </div>

          <div className="stat-card">
            <span className="stat-label">ACTIVE ACCOUNTS</span>
            <div className="stat-val" style={{ color: "#16a34a" }}>
              {metrics.activeStudents}
            </div>
            <span className="stat-sub">Permitted login access</span>
          </div>

          <div className="stat-card">
            <span className="stat-label">DEACTIVATED</span>
            <div className="stat-val" style={{ color: "#dc2626" }}>
              {metrics.deactivatedStudents}
            </div>
            <span className="stat-sub">Suspended accounts</span>
          </div>

          <div className="stat-card">
            <span className="stat-label">RESUMES GENERATED</span>
            <div className="stat-val">{metrics.totalResumes}</div>
            <span className="stat-sub">Stored in MongoDB</span>
          </div>
        </div>
      )}

      {/* 2. TARGET ROLE DISTRIBUTION */}
      {metrics?.targetRolesBreakdown && metrics.targetRolesBreakdown.length > 0 && (
        <div className="card" style={{ marginBottom: "24px" }}>
          <div className="card-header">
            <h3>Student Career Aspirations (Target Roles)</h3>
            <span className="card-tag">Aggregate Analytics</span>
          </div>
          <div style={{ display: "grid", gap: "12px", marginTop: "16px" }}>
            {metrics.targetRolesBreakdown.map((item) => {
              const percentage = metrics.totalStudents > 0
                ? Math.round((item.count / metrics.totalStudents) * 100)
                : 0;
              return (
                <div key={item.role}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px", fontSize: "14px" }}>
                    <strong>{item.role}</strong>
                    <span>
                      {item.count} student{item.count > 1 ? "s" : ""} ({percentage}%)
                    </span>
                  </div>
                  <div className="progress-bar-bg">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${Math.max(percentage, 8)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. STUDENT MANAGEMENT ROSTER */}
      <div className="card">
        <div className="card-header" style={{ flexWrap: "wrap", gap: "14px" }}>
          <div>
            <h3>Registered Student Accounts</h3>
            <p style={{ margin: 0, fontSize: "13px", color: "#6b7280" }}>
              Search by student name or Gmail address, manage activation flags, and audit progress
            </p>
          </div>

          <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid #d1d5db",
                fontSize: "13px",
                minWidth: "220px",
              }}
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid #d1d5db",
                fontSize: "13px",
                background: "#ffffff",
              }}
            >
              <option value="all">All Accounts</option>
              <option value="active">Active Only</option>
              <option value="deactivated">Deactivated Only</option>
              <option value="verified">Verified Only</option>
              <option value="unverified">Unverified Only</option>
            </select>
          </div>
        </div>

        {tableLoading ? (
          <div style={{ padding: "40px", textAlign: "center", color: "#6b7280" }}>
            Searching database...
          </div>
        ) : students.length === 0 ? (
          <div style={{ padding: "40px", textAlign: "center", color: "#6b7280" }}>
            No student accounts match the search criteria.
          </div>
        ) : (
          <div className="admin-table-wrapper" style={{ overflowX: "auto", marginTop: "16px" }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Gmail Address</th>
                  <th>Email Verified</th>
                  <th>Status</th>
                  <th>Registered On</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id}>
                    <td>
                      <strong>{student.name}</strong>
                    </td>
                    <td>{student.email}</td>
                    <td>
                      {student.isEmailVerified ? (
                        <span className="badge badge-verified">Verified</span>
                      ) : (
                        <span className="badge badge-unverified">Pending</span>
                      )}
                    </td>
                    <td>
                      {student.isActive ? (
                        <span className="badge badge-active">Active</span>
                      ) : (
                        <span className="badge badge-suspended">Deactivated</span>
                      )}
                    </td>
                    <td>
                      {new Date(student.createdAt).toLocaleDateString("en-IN", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: "8px" }}>
                        <button
                          type="button"
                          className="admin-btn-secondary"
                          onClick={() => handleOpenAudit(student._id)}
                        >
                          Audit Data
                        </button>

                        <button
                          type="button"
                          className={student.isActive ? "admin-btn-danger" : "admin-btn-success"}
                          onClick={() => handleToggleStatus(student._id, student.isActive)}
                        >
                          {student.isActive ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination controls */}
        {pagination.pages > 1 && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "20px",
              paddingTop: "14px",
              borderTop: "1px solid #e5e7eb",
              fontSize: "13px",
            }}
          >
            <span>
              Showing Page {pagination.page} of {pagination.pages} ({pagination.total} total students)
            </span>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                className="admin-btn-secondary"
                disabled={pagination.page <= 1}
                onClick={() => fetchStudents(pagination.page - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className="admin-btn-secondary"
                disabled={pagination.page >= pagination.pages}
                onClick={() => fetchStudents(pagination.page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4. STUDENT AUDIT MODAL */}
      {(auditStudent || auditLoading) && (
        <div
          className="auth-overlay"
          onClick={() => {
            if (!auditLoading) setAuditStudent(null);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="auth-modal"
            style={{ maxWidth: "640px", maxHeight: "85vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="auth-close-btn"
              onClick={() => setAuditStudent(null)}
              aria-label="Close Audit Window"
            >
              ✕
            </button>

            {auditLoading ? (
              <div style={{ padding: "40px", textAlign: "center" }}>
                <div className="spinner"></div>
                <p>Retrieving student records from MongoDB...</p>
              </div>
            ) : (
              <div>
                <div className="auth-header" style={{ textAlign: "left", marginBottom: "20px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div className="auth-brand-badge">CP</div>
                    <div>
                      <h3 style={{ margin: 0 }}>{auditStudent.student.name}</h3>
                      <p style={{ margin: "2px 0 0" }}>{auditStudent.student.email}</p>
                    </div>
                  </div>
                </div>

                {/* Profile Audit */}
                <div className="audit-section">
                  <h4 className="audit-subheading">Profile Details</h4>
                  {auditStudent.profile ? (
                    <div className="audit-grid">
                      <div>
                        <span className="audit-label">Target Role:</span>{" "}
                        <strong>{auditStudent.profile.targetRole || "Not specified"}</strong>
                      </div>
                      <div>
                        <span className="audit-label">College:</span>{" "}
                        {auditStudent.profile.college || "Not specified"}
                      </div>
                      <div>
                        <span className="audit-label">Degree / Branch:</span>{" "}
                        {auditStudent.profile.degree} {auditStudent.profile.branch}
                      </div>
                      <div>
                        <span className="audit-label">Graduation Year:</span>{" "}
                        {auditStudent.profile.graduationYear || "—"}
                      </div>
                      <div>
                        <span className="audit-label">CGPA / Score:</span>{" "}
                        {auditStudent.profile.cgpa || "—"}
                      </div>
                      <div>
                        <span className="audit-label">Work Arrangement:</span>{" "}
                        {auditStudent.profile.workArrangement || "Flexible"}
                      </div>
                    </div>
                  ) : (
                    <p style={{ color: "#6b7280", fontSize: "13px" }}>No profile saved yet.</p>
                  )}
                </div>

                {/* Skills Inventory Audit */}
                <div className="audit-section">
                  <h4 className="audit-subheading">
                    Skills Inventory ({auditStudent.skills?.length || 0})
                  </h4>
                  {auditStudent.skills?.length > 0 ? (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                      {auditStudent.skills.map((s, idx) => (
                        <span key={idx} className="badge badge-active" style={{ fontSize: "12px" }}>
                          {s.name} ({s.proficiency})
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p style={{ color: "#6b7280", fontSize: "13px" }}>No skills added yet.</p>
                  )}
                </div>

                {/* Roadmap Progress Audit */}
                <div className="audit-section">
                  <h4 className="audit-subheading">Roadmap Milestones</h4>
                  <p style={{ fontSize: "13px", margin: "4px 0" }}>
                    Completed Standard Tasks:{" "}
                    <strong>{auditStudent.roadmap?.completedTasks?.length || 0}</strong>
                  </p>
                  <p style={{ fontSize: "13px", margin: "4px 0" }}>
                    Custom Learning Tasks:{" "}
                    <strong>{auditStudent.roadmap?.customTasks?.length || 0}</strong>
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminView;
