import { useEffect, useState, useMemo } from "react";
import { resumeApi } from "../services/api";
import { analyzeResumeQuality, analyzeJobDescriptionMatch } from "../services/atsAnalyzer";
import { downloadResumeAsDocx } from "../services/docxExporter";

/**
 * Creates default resume data structure mapped from student profile
 */
const createResumeFromProfile = (profile, fallbackSkills = []) => {
  const p = profile || {};
  const rawSkills = Array.isArray(fallbackSkills)
    ? fallbackSkills.map((s) => (typeof s === "string" ? s : s.name))
    : [];
  return {
    targetRole: p.targetRole || "",
    targetJobDescription: "",
    personal: {
      fullName: p.name || "",
      email: p.email || "",
      phone: p.phone || "",
      location: p.location || "",
      linkedin: p.linkedin || "",
      github: p.github || "",
      portfolio: p.portfolio || "",
    },
    summary: p.careerGoal || "",
    sectionSettings: [
      { id: "personal", label: "Contact Information", enabled: true, order: 0 },
      { id: "summary", label: "Professional Summary", enabled: true, order: 1 },
      { id: "education", label: "Education", enabled: true, order: 2 },
      { id: "skills", label: "Technical Skills", enabled: true, order: 3 },
      { id: "projects", label: "Projects", enabled: true, order: 4 },
      { id: "experience", label: "Work Experience & Internships", enabled: (p.workExperience && p.workExperience.length > 0), order: 5 },
      { id: "certifications", label: "Certifications", enabled: true, order: 6 },
      { id: "achievements", label: "Achievements & Activities", enabled: true, order: 7 },
      { id: "additional", label: "Additional Information", enabled: true, order: 8 },
    ],
    education:
      Array.isArray(p.educationHistory) && p.educationHistory.length > 0
        ? p.educationHistory.map((edu) => ({
            id: edu.id || `edu-${Date.now()}`,
            degree: edu.degree || "",
            branch: edu.branch || "",
            institution: edu.institution || "",
            year: edu.graduationYear ? (edu.startYear ? `${edu.startYear} – ${edu.graduationYear}` : edu.graduationYear) : "",
            score: edu.score || "",
            academicAchievements: edu.academicAchievements || "",
            relevantCoursework: edu.relevantCoursework || "",
          }))
        : p.college || p.degree
        ? [
            {
              id: "edu-1",
              degree: p.degree || "Bachelor of Technology",
              branch: p.branch || "Computer Science",
              institution: p.college || "",
              year: p.graduationYear ? `Class of ${p.graduationYear}` : "",
              score: p.cgpa ? `CGPA: ${p.cgpa}` : "",
              academicAchievements: "",
              relevantCoursework: "",
            },
          ]
        : [],
    skillsCategorized: {
      languages: Array.isArray(p.technicalSkills?.languages) ? [...p.technicalSkills.languages] : [],
      frontend: Array.isArray(p.technicalSkills?.frontend) ? [...p.technicalSkills.frontend] : [],
      backend: Array.isArray(p.technicalSkills?.backend) ? [...p.technicalSkills.backend] : [],
      databases: Array.isArray(p.technicalSkills?.databases) ? [...p.technicalSkills.databases] : [],
      frameworks: Array.isArray(p.technicalSkills?.frameworks) ? [...p.technicalSkills.frameworks] : [],
      tools: Array.isArray(p.technicalSkills?.tools) ? [...p.technicalSkills.tools] : [],
      other: Array.isArray(p.technicalSkills?.other) ? [...p.technicalSkills.other] : [],
    },
    skillsRaw: rawSkills,
    projects: Array.isArray(p.projects)
      ? p.projects.map((proj) => ({ ...proj }))
      : [],
    experience: Array.isArray(p.workExperience)
      ? p.workExperience.map((exp) => ({
          id: exp.id || `exp-${Date.now()}`,
          company: exp.organization || "",
          role: exp.title || "",
          employmentType: exp.employmentType || "Internship",
          duration: [exp.startDate, exp.endDate].filter(Boolean).join(" – "),
          description: exp.responsibilities || "",
          achievements: exp.achievements || "",
          technologies: exp.technologies || "",
        }))
      : [],
    certifications: Array.isArray(p.certifications)
      ? p.certifications.map((c) => ({
          id: c.id || `cert-${Date.now()}`,
          name: c.name || "",
          issuer: c.issuer || "",
          year: c.issueDate || "",
          url: c.credentialUrl || "",
          credentialId: c.credentialId || "",
        }))
      : [],
    achievements: Array.isArray(p.achievements)
      ? p.achievements.map((a) => ({
          id: a.id || `ach-${Date.now()}`,
          title: a.title || "",
          category: a.category || "Award",
          description: a.description || "",
          year: a.year || "",
        }))
      : [],
    additionalInfo: {
      languages: Array.isArray(p.additionalInfo?.languages) ? [...p.additionalInfo.languages] : [],
      interests: Array.isArray(p.additionalInfo?.interests) ? [...p.additionalInfo.interests] : [],
      otherInfo: p.additionalInfo?.otherInfo || "",
    },
  };
};

function loadStoredResume(profile, fallbackSkills = []) {
  try {
    const saved = localStorage.getItem("careerpilot_resume");
    if (saved) {
      const parsed = JSON.parse(saved);
      const defaultData = createResumeFromProfile(profile, fallbackSkills);
      return {
        ...defaultData,
        ...parsed,
        personal: { ...defaultData.personal, ...(parsed.personal || {}) },
        sectionSettings: parsed.sectionSettings || defaultData.sectionSettings,
        education: Array.isArray(parsed.education) ? parsed.education : defaultData.education,
        projects: Array.isArray(parsed.projects) ? parsed.projects : defaultData.projects,
        experience: Array.isArray(parsed.experience) ? parsed.experience : defaultData.experience,
        certifications: Array.isArray(parsed.certifications) ? parsed.certifications : defaultData.certifications,
        achievements: Array.isArray(parsed.achievements) ? parsed.achievements : defaultData.achievements,
        skillsCategorized: parsed.skillsCategorized || defaultData.skillsCategorized,
        additionalInfo: parsed.additionalInfo || defaultData.additionalInfo,
      };
    }
    return createResumeFromProfile(profile, fallbackSkills);
  } catch {
    return createResumeFromProfile(profile, fallbackSkills);
  }
}

function ResumeBuilderView({ profile, skills = [], user }) {
  const [resume, setResume] = useState(() => loadStoredResume(profile, skills));
  const [activeTab, setActiveTab] = useState("preview"); // 'preview' | 'editor' | 'ats'
  const [cloudSaving, setCloudSaving] = useState(false);
  const [cloudSavedNotice, setCloudSavedNotice] = useState("");
  const [docxExporting, setDocxExporting] = useState(false);
  const [importNotice, setImportNotice] = useState("");

  // Load cloud resume on mount if user is authenticated
  useEffect(() => {
    if (user) {
      resumeApi
        .get()
        .then((res) => {
          if (res.success && res.resume) {
            setResume((prev) => ({
              ...prev,
              ...res.resume,
              personal: {
                ...prev.personal,
                ...(res.resume.personal || {}),
              },
            }));
          }
        })
        .catch((e) => {
          console.log("[Resume] Cloud fetch note:", e.message);
        });
    }
  }, [user]);

  // Sync resume changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("careerpilot_resume", JSON.stringify(resume));
    } catch (err) {
      console.error("Failed to save resume in localStorage:", err);
    }
  }, [resume]);

  // Save to MongoDB Cloud
  const handleSaveToCloud = async () => {
    if (!user) return;
    setCloudSaving(true);
    setCloudSavedNotice("");
    try {
      const res = await resumeApi.update(resume);
      if (res.success) {
        setCloudSavedNotice("Saved to Account!");
        setTimeout(() => setCloudSavedNotice(""), 3500);
      }
    } catch (err) {
      console.error("[Resume] Cloud save failed:", err);
    } finally {
      setCloudSaving(false);
    }
  };

  // Import / Sync from Master Student Profile
  const handleImportFromProfile = () => {
    const imported = createResumeFromProfile(profile, skills);
    // Retain targetJobDescription if user entered it
    imported.targetJobDescription = resume.targetJobDescription || "";
    setResume(imported);
    setImportNotice("Populated resume with latest master profile information!");
    setTimeout(() => setImportNotice(""), 4000);
  };

  // Export as DOCX
  const handleExportDocx = async () => {
    setDocxExporting(true);
    try {
      await downloadResumeAsDocx(resume);
    } catch (err) {
      console.error("Failed to export DOCX:", err);
    } finally {
      setDocxExporting(false);
    }
  };

  // Browser PDF Print
  const handlePrint = () => {
    window.print();
  };

  // ---------------- ATS ANALYSIS CALCULATIONS ----------------
  const atsQuality = useMemo(() => {
    return analyzeResumeQuality(resume);
  }, [resume]);

  const atsMatch = useMemo(() => {
    return analyzeJobDescriptionMatch(resume, resume.targetJobDescription);
  }, [resume]);

  // Section visibility and reordering handlers
  const handleToggleSection = (sectionId) => {
    setResume((prev) => {
      const settings = (prev.sectionSettings || []).map((s) =>
        s.id === sectionId ? { ...s, enabled: !s.enabled } : s
      );
      return { ...prev, sectionSettings: settings };
    });
  };

  const handleMoveSection = (index, direction) => {
    setResume((prev) => {
      const settings = [...(prev.sectionSettings || [])];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= settings.length) return prev;
      const temp = settings[index];
      settings[index] = settings[targetIndex];
      settings[targetIndex] = temp;
      // Re-assign order numbers
      settings.forEach((s, idx) => (s.order = idx));
      return { ...prev, sectionSettings: settings };
    });
  };

  // Personal Info change handler
  const handlePersonalChange = (field, value) => {
    setResume((prev) => ({
      ...prev,
      personal: { ...(prev.personal || {}), [field]: value },
    }));
  };

  // Derived contact info
  const displayName = resume.personal?.fullName || profile.name || "";
  const displayEmail = resume.personal?.email || profile.email || "";
  const displayPhone = resume.personal?.phone || profile.phone || "";
  const displayLocation = resume.personal?.location || profile.location || "";
  const displayLinkedin = resume.personal?.linkedin || profile.linkedin || "";
  const displayGithub = resume.personal?.github || profile.github || "";
  const displayPortfolio = resume.personal?.portfolio || profile.portfolio || "";

  // Helper to check if a section is enabled in settings
  const isSectionEnabled = (sectionId) => {
    if (!resume.sectionSettings) return true;
    const item = resume.sectionSettings.find((s) => s.id === sectionId);
    return item ? item.enabled !== false : true;
  };

  // Sorted list of enabled sections for live preview
  const orderedSections = useMemo(() => {
    const list = [
      { id: "summary", order: 1 },
      { id: "education", order: 2 },
      { id: "skills", order: 3 },
      { id: "projects", order: 4 },
      { id: "experience", order: 5 },
      { id: "certifications", order: 6 },
      { id: "achievements", order: 7 },
      { id: "additional", order: 8 },
    ];
    if (resume.sectionSettings && resume.sectionSettings.length > 0) {
      return [...resume.sectionSettings]
        .filter((s) => s.id !== "personal" && s.enabled !== false)
        .sort((a, b) => (a.order || 0) - (b.order || 0));
    }
    return list;
  }, [resume.sectionSettings]);

  return (
    <div className="feature-page resume-builder-page">
      {/* HEADER & INTRODUCTION */}
      <div className="eyebrow">ATS RESUME SYSTEM & ANALYSIS</div>
      <h1>Professional ATS Resume Builder & Analyzer</h1>
      <p className="feature-intro">
        Generate single-column, ATS-compliant resumes synchronized directly with your Master Career Profile.
        Evaluate real-time resume quality and tailor your skills against any target job description.
      </p>

      {/* TOP NOTICES */}
      {importNotice && (
        <div className="auth-alert success-alert" style={{ marginBottom: "16px" }}>
          <span>✅</span>
          <span>{importNotice}</span>
        </div>
      )}

      {/* NAVIGATION TABS & ACTION TOOLBAR */}
      <div className="resume-toolbar-row">
        <div className="resume-tabs-group">
          <button
            type="button"
            className={`tab-btn ${activeTab === "preview" ? "active" : ""}`}
            onClick={() => setActiveTab("preview")}
          >
            📄 Live ATS Preview
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === "editor" ? "active" : ""}`}
            onClick={() => setActiveTab("editor")}
          >
            ✏️ Content & Sections Editor
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === "ats" ? "active" : ""}`}
            onClick={() => setActiveTab("ats")}
          >
            ⚡ ATS Quality & JD Match
            <span className="tab-score-pill">{atsQuality.qualityScore}%</span>
          </button>
        </div>

        <div className="resume-actions-group">
          <button
            type="button"
            className="secondary-btn"
            style={{ margin: 0, fontSize: "12.5px" }}
            onClick={handleImportFromProfile}
            title="Import all data from your Master Student Profile"
          >
            🔄 Sync from Profile
          </button>

          {user && (
            <button
              type="button"
              className="secondary-btn"
              style={{
                margin: 0,
                background: "#f0fdf4",
                borderColor: "#86efac",
                color: "#166534",
                fontSize: "12.5px",
                fontWeight: 600,
              }}
              onClick={handleSaveToCloud}
              disabled={cloudSaving}
            >
              {cloudSaving ? "Saving..." : "💾 Save to Account"}
            </button>
          )}

          <button
            type="button"
            className="secondary-btn"
            style={{
              margin: 0,
              background: "#eff6ff",
              borderColor: "#bfdbfe",
              color: "#1d4ed8",
              fontSize: "12.5px",
              fontWeight: 600,
            }}
            onClick={handleExportDocx}
            disabled={docxExporting}
          >
            {docxExporting ? "Exporting..." : "📥 Download Word (.docx)"}
          </button>

          <button
            type="button"
            className="primary-btn"
            style={{ margin: 0, fontSize: "12.5px" }}
            onClick={handlePrint}
          >
            🖨️ Print / Save as PDF
          </button>
        </div>
      </div>

      {cloudSavedNotice && (
        <div style={{ textAlign: "right", margin: "4px 0 12px", fontSize: "12px", color: "#166534", fontWeight: 600 }}>
          ✓ {cloudSavedNotice}
        </div>
      )}

      {/* =========================================================================
          TAB 1: LIVE ATS RESUME PREVIEW
          ========================================================================= */}
      {activeTab === "preview" && (
        <div className="resume-preview-container">
          <div className="ats-notice-banner">
            <span>💡 <strong>Standard ATS Single-Column Format:</strong> Designed strictly with clean typography, clear section rules, and unnested text to maximize ATS parsing accuracy across Workday, Greenhouse, Taleo, and campus recruitment portals.</span>
          </div>

          <div id="printable-resume" className="ats-paper">
            {/* 1. HEADER (Always first) */}
            <header className="ats-header">
              <h1 className="ats-name">{displayName || "Your Name"}</h1>
              <div className="ats-contact-line">
                {[
                  displayEmail ? { key: "email", node: <span>{displayEmail}</span> } : null,
                  displayPhone ? { key: "phone", node: <span>{displayPhone}</span> } : null,
                  displayLocation ? { key: "location", node: <span>{displayLocation}</span> } : null,
                  displayLinkedin ? { key: "linkedin", node: <span><a href={displayLinkedin} target="_blank" rel="noreferrer">LinkedIn</a></span> } : null,
                  displayGithub ? { key: "github", node: <span><a href={displayGithub} target="_blank" rel="noreferrer">GitHub</a></span> } : null,
                  displayPortfolio ? { key: "portfolio", node: <span><a href={displayPortfolio} target="_blank" rel="noreferrer">Portfolio</a></span> } : null,
                ]
                  .filter(Boolean)
                  .map((item, idx, arr) => (
                    <span key={item.key}>
                      {item.node}
                      {idx < arr.length - 1 && <span className="ats-divider">|</span>}
                    </span>
                  ))}
              </div>
            </header>

            {/* DYNAMIC ORDERED SECTIONS */}
            {orderedSections.map((sec) => {
              switch (sec.id) {
                case "summary":
                  return resume.summary && resume.summary.trim() ? (
                    <section key="summary" className="ats-section">
                      <h2 className="ats-section-title">PROFESSIONAL SUMMARY</h2>
                      <p className="ats-paragraph">{resume.summary}</p>
                    </section>
                  ) : null;

                case "education":
                  return Array.isArray(resume.education) && resume.education.length > 0 ? (
                    <section key="education" className="ats-section">
                      <h2 className="ats-section-title">EDUCATION</h2>
                      {resume.education.map((edu) => (
                        <div key={edu.id} className="ats-item">
                          <div className="ats-row">
                            <span className="ats-title-bold">{edu.institution || "College / University"}</span>
                            <span className="ats-meta">{[edu.year, edu.score].filter(Boolean).join("  |  ")}</span>
                          </div>
                          {(edu.degree || edu.branch) && (
                            <div className="ats-subtitle">
                              {[edu.degree, edu.branch].filter(Boolean).join(" in ")}
                            </div>
                          )}
                          {edu.relevantCoursework && (
                            <div className="ats-bullet">• Relevant Coursework: {edu.relevantCoursework}</div>
                          )}
                          {edu.academicAchievements && (
                            <div className="ats-bullet">• Honors & Achievements: {edu.academicAchievements}</div>
                          )}
                        </div>
                      ))}
                    </section>
                  ) : null;

                case "skills": {
                  const cat = resume.skillsCategorized || {};
                  const raw = resume.skillsRaw || [];
                  const hasCat = Object.values(cat).some((arr) => Array.isArray(arr) && arr.length > 0);
                  return hasCat || raw.length > 0 ? (
                    <section key="skills" className="ats-section">
                      <h2 className="ats-section-title">TECHNICAL SKILLS</h2>
                      {hasCat ? (
                        <div className="ats-skills-grid">
                          {cat.languages?.length > 0 && <div><strong>Programming Languages:</strong> {cat.languages.join(", ")}</div>}
                          {cat.frontend?.length > 0 && <div><strong>Frontend Technologies:</strong> {cat.frontend.join(", ")}</div>}
                          {cat.backend?.length > 0 && <div><strong>Backend Technologies & APIs:</strong> {cat.backend.join(", ")}</div>}
                          {cat.databases?.length > 0 && <div><strong>Databases & Storage:</strong> {cat.databases.join(", ")}</div>}
                          {cat.frameworks?.length > 0 && <div><strong>Frameworks & Libraries:</strong> {cat.frameworks.join(", ")}</div>}
                          {cat.tools?.length > 0 && <div><strong>Developer Tools & Cloud:</strong> {cat.tools.join(", ")}</div>}
                          {cat.other?.length > 0 && <div><strong>Methodologies & Concepts:</strong> {cat.other.join(", ")}</div>}
                        </div>
                      ) : (
                        <div className="ats-paragraph">
                          <strong>Core Skills:</strong> {raw.join(", ")}
                        </div>
                      )}
                    </section>
                  ) : null;
                }

                case "projects":
                  return Array.isArray(resume.projects) && resume.projects.length > 0 ? (
                    <section key="projects" className="ats-section">
                      <h2 className="ats-section-title">PROJECTS</h2>
                      {resume.projects.map((proj) => (
                        <div key={proj.id} className="ats-item">
                          <div className="ats-row">
                            <span className="ats-title-bold">
                              {proj.title} {proj.tech ? `| ${proj.tech}` : ""}
                            </span>
                            <span className="ats-meta">{proj.duration || ""}</span>
                          </div>
                          {(proj.githubUrl || proj.liveUrl) && (
                            <div className="ats-links-line">
                              {proj.githubUrl && <span>GitHub: {proj.githubUrl}</span>}
                              {proj.githubUrl && proj.liveUrl && <span className="ats-divider">|</span>}
                              {proj.liveUrl && <span>Demo: {proj.liveUrl}</span>}
                            </div>
                          )}
                          {proj.role && <div className="ats-bullet">• Role & Contributions: {proj.role}</div>}
                          {proj.description && <div className="ats-bullet">• {proj.description}</div>}
                          {proj.keyFeatures && <div className="ats-bullet">• Key Features: {proj.keyFeatures}</div>}
                          {proj.measurableOutcomes && (
                            <div className="ats-bullet">
                              • <strong>Measurable Impact:</strong> {proj.measurableOutcomes}
                            </div>
                          )}
                        </div>
                      ))}
                    </section>
                  ) : null;

                case "experience":
                  return Array.isArray(resume.experience) && resume.experience.length > 0 ? (
                    <section key="experience" className="ats-section">
                      <h2 className="ats-section-title">WORK EXPERIENCE & INTERNSHIPS</h2>
                      {resume.experience.map((exp) => (
                        <div key={exp.id} className="ats-item">
                          <div className="ats-row">
                            <span className="ats-title-bold">{exp.role} — {exp.company}</span>
                            <span className="ats-meta">{[exp.employmentType, exp.duration].filter(Boolean).join(" | ")}</span>
                          </div>
                          {exp.responsibilities && <div className="ats-bullet">• {exp.responsibilities}</div>}
                          {exp.achievements && (
                            <div className="ats-bullet">• <strong>Key Achievement:</strong> {exp.achievements}</div>
                          )}
                          {exp.technologies && (
                            <div className="ats-bullet">• <strong>Technologies:</strong> {exp.technologies}</div>
                          )}
                        </div>
                      ))}
                    </section>
                  ) : null;

                case "certifications":
                  return Array.isArray(resume.certifications) && resume.certifications.length > 0 ? (
                    <section key="certifications" className="ats-section">
                      <h2 className="ats-section-title">CERTIFICATIONS</h2>
                      <div className="ats-bullet-list">
                        {resume.certifications.map((c) => (
                          <div key={c.id} className="ats-bullet">
                            • <strong>{c.name}</strong> {c.issuer ? `— ${c.issuer}` : ""}{c.year ? ` (${c.year})` : ""}{c.credentialId ? ` | ID: ${c.credentialId}` : ""}
                          </div>
                        ))}
                      </div>
                    </section>
                  ) : null;

                case "achievements":
                  return Array.isArray(resume.achievements) && resume.achievements.length > 0 ? (
                    <section key="achievements" className="ats-section">
                      <h2 className="ats-section-title">HONORS & ACHIEVEMENTS</h2>
                      <div className="ats-bullet-list">
                        {resume.achievements.map((a) => (
                          <div key={a.id} className="ats-bullet">
                            • <strong>{a.title}</strong>{a.year ? ` (${a.year})` : ""}{a.description ? `: ${a.description}` : ""}
                          </div>
                        ))}
                      </div>
                    </section>
                  ) : null;

                case "additional": {
                  const addl = resume.additionalInfo || {};
                  const langs = addl.languages?.join(", ");
                  const interests = addl.interests?.join(", ");
                  const other = addl.otherInfo;
                  return langs || interests || other ? (
                    <section key="additional" className="ats-section">
                      <h2 className="ats-section-title">ADDITIONAL INFORMATION</h2>
                      {langs && <div className="ats-bullet">• <strong>Languages:</strong> {langs}</div>}
                      {interests && <div className="ats-bullet">• <strong>Areas of Interest:</strong> {interests}</div>}
                      {other && <div className="ats-bullet">• <strong>Other:</strong> {other}</div>}
                    </section>
                  ) : null;
                }

                default:
                  return null;
              }
            })}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: CONTENT & SECTION SETTINGS EDITOR
          ========================================================================= */}
      {activeTab === "editor" && (
        <div className="card" style={{ maxWidth: "880px" }}>
          <div className="card-header">
            <div>
              <h3>Resume Content & Section Customizer</h3>
              <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                Select which sections to include, reorder sections to highlight your strongest assets, and customize text without changing your master profile.
              </p>
            </div>
          </div>

          {/* SECTION VISIBILITY & REORDERING CONTROL */}
          <div className="section-reorder-box" style={{ marginTop: "18px" }}>
            <h4 style={{ margin: "0 0 10px", fontSize: "14px", color: "#0f172a" }}>
              Section Visibility & Order
            </h4>
            <div style={{ display: "grid", gap: "8px" }}>
              {(resume.sectionSettings || []).map((sec, idx) => (
                <div key={sec.id} className="reorder-item-row">
                  <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13.5px", fontWeight: 600, cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={sec.enabled !== false}
                      onChange={() => handleToggleSection(sec.id)}
                    />
                    {sec.label}
                  </label>

                  <div style={{ display: "flex", gap: "6px" }}>
                    <button
                      type="button"
                      className="admin-btn-secondary"
                      disabled={idx === 0}
                      onClick={() => handleMoveSection(idx, -1)}
                      title="Move section up"
                    >
                      ▲ Up
                    </button>
                    <button
                      type="button"
                      className="admin-btn-secondary"
                      disabled={idx === (resume.sectionSettings?.length || 1) - 1}
                      onClick={() => handleMoveSection(idx, 1)}
                      title="Move section down"
                    >
                      ▼ Down
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* EDIT PERSONAL OVERRIDES */}
          <div style={{ marginTop: "24px" }}>
            <h4 style={{ margin: "0 0 12px", fontSize: "15px", color: "#0f172a" }}>
              Resume Contact Header
            </h4>
            <div className="profile-fields">
              <div className="profile-field">
                <label>Display Full Name</label>
                <input
                  type="text"
                  value={resume.personal?.fullName || ""}
                  onChange={(e) => handlePersonalChange("fullName", e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                />
              </div>
              <div className="profile-field">
                <label>Professional Email</label>
                <input
                  type="email"
                  value={resume.personal?.email || ""}
                  onChange={(e) => handlePersonalChange("email", e.target.value)}
                  placeholder="e.g. rahul.sharma@gmail.com"
                />
              </div>
              <div className="profile-field">
                <label>Phone Number</label>
                <input
                  type="text"
                  value={resume.personal?.phone || ""}
                  onChange={(e) => handlePersonalChange("phone", e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                />
              </div>
              <div className="profile-field">
                <label>Location</label>
                <input
                  type="text"
                  value={resume.personal?.location || ""}
                  onChange={(e) => handlePersonalChange("location", e.target.value)}
                  placeholder="e.g. Bangalore, India"
                />
              </div>
              <div className="profile-field">
                <label>LinkedIn URL</label>
                <input
                  type="url"
                  value={resume.personal?.linkedin || ""}
                  onChange={(e) => handlePersonalChange("linkedin", e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                />
              </div>
              <div className="profile-field">
                <label>GitHub URL</label>
                <input
                  type="url"
                  value={resume.personal?.github || ""}
                  onChange={(e) => handlePersonalChange("github", e.target.value)}
                  placeholder="https://github.com/username"
                />
              </div>
            </div>
          </div>

          {/* EDIT SUMMARY */}
          {isSectionEnabled("summary") && (
            <div style={{ marginTop: "24px" }}>
              <h4 style={{ margin: "0 0 8px", fontSize: "15px", color: "#0f172a" }}>
                Professional Summary
              </h4>
              <textarea
                rows={3}
                value={resume.summary || ""}
                onChange={(e) => setResume({ ...resume, summary: e.target.value })}
                placeholder="2–3 sentences summarizing your technical background, core skills, and placement objective..."
                style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1.5px solid #dce2e9", fontFamily: "inherit", fontSize: "13.5px" }}
              />
            </div>
          )}

          {/* EDIT PROJECTS */}
          {isSectionEnabled("projects") && (
            <div style={{ marginTop: "24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <h4 style={{ margin: 0, fontSize: "15px", color: "#0f172a" }}>
                  Projects ({resume.projects?.length || 0})
                </h4>
                <button
                  type="button"
                  className="secondary-btn"
                  style={{ margin: 0, fontSize: "12px" }}
                  onClick={() => {
                    const newProj = {
                      id: `proj-${Date.now()}`,
                      title: "New Project",
                      tech: "React, Node.js",
                      role: "Developer",
                      description: "Project description and key contributions.",
                      keyFeatures: "",
                      measurableOutcomes: "",
                      githubUrl: "",
                      liveUrl: "",
                    };
                    setResume({ ...resume, projects: [...(resume.projects || []), newProj] });
                  }}
                >
                  + Add Project to Resume
                </button>
              </div>

              {resume.projects?.map((proj, pIdx) => (
                <div key={proj.id || pIdx} className="entry-item-card" style={{ marginBottom: "12px" }}>
                  <div className="profile-fields">
                    <div className="profile-field">
                      <label>Project Title</label>
                      <input
                        type="text"
                        value={proj.title || ""}
                        onChange={(e) => {
                          const updated = [...resume.projects];
                          updated[pIdx].title = e.target.value;
                          setResume({ ...resume, projects: updated });
                        }}
                      />
                    </div>
                    <div className="profile-field">
                      <label>Technologies Used</label>
                      <input
                        type="text"
                        value={proj.tech || ""}
                        onChange={(e) => {
                          const updated = [...resume.projects];
                          updated[pIdx].tech = e.target.value;
                          setResume({ ...resume, projects: updated });
                        }}
                      />
                    </div>
                    <div className="profile-field" style={{ gridColumn: "1 / -1" }}>
                      <label>Description & Features</label>
                      <textarea
                        rows={2}
                        value={proj.description || ""}
                        onChange={(e) => {
                          const updated = [...resume.projects];
                          updated[pIdx].description = e.target.value;
                          setResume({ ...resume, projects: updated });
                        }}
                        style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1.5px solid #dce2e9", fontFamily: "inherit", fontSize: "13px" }}
                      />
                    </div>
                    <div className="profile-field" style={{ gridColumn: "1 / -1" }}>
                      <label>Measurable Outcomes / Impact</label>
                      <input
                        type="text"
                        value={proj.measurableOutcomes || ""}
                        onChange={(e) => {
                          const updated = [...resume.projects];
                          updated[pIdx].measurableOutcomes = e.target.value;
                          setResume({ ...resume, projects: updated });
                        }}
                        placeholder="e.g. Improved query efficiency by 30% and handled 500+ daily requests."
                      />
                    </div>
                  </div>
                  <div style={{ textAlign: "right", marginTop: "8px" }}>
                    <button
                      type="button"
                      className="admin-btn-danger"
                      onClick={() => {
                        const updated = resume.projects.filter((_, i) => i !== pIdx);
                        setResume({ ...resume, projects: updated });
                      }}
                    >
                      Remove Project
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* EDIT WORK EXPERIENCE */}
          {isSectionEnabled("experience") && (
            <div style={{ marginTop: "24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <h4 style={{ margin: 0, fontSize: "15px", color: "#0f172a" }}>
                  Work Experience & Internships ({resume.experience?.length || 0})
                </h4>
                <button
                  type="button"
                  className="secondary-btn"
                  style={{ margin: 0, fontSize: "12px" }}
                  onClick={() => {
                    const newExp = {
                      id: `exp-${Date.now()}`,
                      company: "Company Name",
                      role: "Software Intern",
                      employmentType: "Internship",
                      duration: "May 2024 – Aug 2024",
                      description: "Key responsibilities and engineering accomplishments.",
                      achievements: "",
                      technologies: "",
                    };
                    setResume({ ...resume, experience: [...(resume.experience || []), newExp] });
                  }}
                >
                  + Add Experience
                </button>
              </div>

              {resume.experience?.map((exp, eIdx) => (
                <div key={exp.id || eIdx} className="entry-item-card" style={{ marginBottom: "12px" }}>
                  <div className="profile-fields">
                    <div className="profile-field">
                      <label>Job Title / Role</label>
                      <input
                        type="text"
                        value={exp.role || ""}
                        onChange={(e) => {
                          const updated = [...resume.experience];
                          updated[eIdx].role = e.target.value;
                          setResume({ ...resume, experience: updated });
                        }}
                      />
                    </div>
                    <div className="profile-field">
                      <label>Organization / Company</label>
                      <input
                        type="text"
                        value={exp.company || ""}
                        onChange={(e) => {
                          const updated = [...resume.experience];
                          updated[eIdx].company = e.target.value;
                          setResume({ ...resume, experience: updated });
                        }}
                      />
                    </div>
                    <div className="profile-field" style={{ gridColumn: "1 / -1" }}>
                      <label>Responsibilities & Technical Accomplishments</label>
                      <textarea
                        rows={2}
                        value={exp.description || ""}
                        onChange={(e) => {
                          const updated = [...resume.experience];
                          updated[eIdx].description = e.target.value;
                          setResume({ ...resume, experience: updated });
                        }}
                        style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1.5px solid #dce2e9", fontFamily: "inherit", fontSize: "13px" }}
                      />
                    </div>
                  </div>
                  <div style={{ textAlign: "right", marginTop: "8px" }}>
                    <button
                      type="button"
                      className="admin-btn-danger"
                      onClick={() => {
                        const updated = resume.experience.filter((_, i) => i !== eIdx);
                        setResume({ ...resume, experience: updated });
                      }}
                    >
                      Remove Experience
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          TAB 3: ATS QUALITY & JOB DESCRIPTION MATCH
          ========================================================================= */}
      {activeTab === "ats" && (
        <div style={{ display: "grid", gap: "20px", maxWidth: "980px" }}>
          {/* JOB DESCRIPTION INPUT BOX */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3>Target Job Description Matching</h3>
                <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                  Paste a real campus placement job description to calculate your ATS keyword match score and discover critical missing requirements.
                </p>
              </div>
            </div>

            <div style={{ marginTop: "16px" }}>
              <label style={{ fontSize: "13px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                Target Job Role
              </label>
              <input
                type="text"
                value={resume.targetRole || profile.targetRole || ""}
                onChange={(e) => setResume({ ...resume, targetRole: e.target.value })}
                placeholder="e.g. Full Stack Developer, Java Backend Engineer"
                className="auth-input"
                style={{ marginBottom: "12px" }}
              />

              <label style={{ fontSize: "13px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                Paste Target Job Description (JD)
              </label>
              <textarea
                rows={5}
                value={resume.targetJobDescription || ""}
                onChange={(e) => setResume({ ...resume, targetJobDescription: e.target.value })}
                placeholder="Paste the job requirements, responsibilities, and required qualifications here to analyze keyword alignment..."
                style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1.5px solid #dce2e9", fontFamily: "inherit", fontSize: "13.5px" }}
              />
            </div>
          </div>

          {/* DUAL SCORE CARDS */}
          <div className="stats-row" style={{ gridTemplateColumns: "1fr 1fr" }}>
            {/* QUALITY SCORE */}
            <div className="stat-card" style={{ borderLeft: "4px solid #16a34a" }}>
              <span className="stat-label">ATS RESUME QUALITY SCORE</span>
              <div className="stat-val" style={{ color: atsQuality.qualityScore >= 80 ? "#16a34a" : atsQuality.qualityScore >= 60 ? "#354fda" : "#d97706" }}>
                {atsQuality.qualityScore} / 100
              </div>
              <span className="stat-sub">
                Evaluates section completeness, formatting, action verbs & measurable impact
              </span>
            </div>

            {/* JD MATCH SCORE */}
            <div className="stat-card" style={{ borderLeft: "4px solid #354fda" }}>
              <span className="stat-label">JOB DESCRIPTION MATCH SCORE</span>
              <div className="stat-val" style={{ color: atsMatch.matchScore === null ? "#64748b" : atsMatch.matchScore >= 75 ? "#16a34a" : atsMatch.matchScore >= 50 ? "#354fda" : "#dc2626" }}>
                {atsMatch.matchScore !== null ? `${atsMatch.matchScore}%` : "—"}
              </div>
              <span className="stat-sub">
                {atsMatch.matchScore !== null
                  ? `${atsMatch.matchedKeywords.length} of ${atsMatch.totalJdKeywordsCount || 0} technical keywords matched`
                  : "Paste a job description above to calculate keyword match"}
              </span>
            </div>
          </div>

          {/* SCORING METHODOLOGY & TRANSPARENCY DISCLAIMER */}
          <div
            style={{
              padding: "14px 18px",
              borderRadius: "8px",
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              fontSize: "12px",
              color: "#475569",
              lineHeight: 1.6,
            }}
          >
            <strong style={{ color: "#1e293b" }}>Scoring Methodology & Evaluation Notice:</strong>
            <div style={{ marginTop: "4px" }}>
              • <strong>Resume Quality (100 pts max):</strong> Transparently scored across 6 criteria: Contact Completeness (15 pts), Professional Summary (10 pts), Academic Structure (15 pts), Categorized Technical Skills (20 pts), Project Stack & Action Verbs (25 pts), and Experience/Depth (15 pts).
              <br />
              • <strong>JD Match Percentage:</strong> Deterministic lexical comparison against technical skills parsed from the job description.
              <br />
              • <em>Disclaimer:</em> This tool provides heuristic educational guidance for placement preparation. It does not claim or guarantee algorithmic compatibility with any proprietary third-party commercial ATS platform.
            </div>
          </div>

          {/* SECTION BREAKDOWN */}
          <div className="card">
            <h4 style={{ margin: "0 0 14px", fontSize: "15px", color: "#0f172a" }}>
              ATS Section Quality Breakdown
            </h4>
            <div style={{ display: "grid", gap: "10px" }}>
              {Object.entries(atsQuality.sectionScores || {}).map(([key, sec]) => {
                const pct = Math.round((sec.score / sec.max) * 100);
                return (
                  <div key={key}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "3px" }}>
                      <strong>{sec.label}</strong>
                      <span>{sec.score} / {sec.max} pts ({pct}%)</span>
                    </div>
                    <div className="progress-bar-bg" style={{ height: "6px" }}>
                      <div
                        className="progress-bar-fill"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: pct >= 80 ? "#16a34a" : pct >= 50 ? "#354fda" : "#e11d48",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* KEYWORD MATCH ANALYSIS (When JD is supplied) */}
          {atsMatch.matchScore !== null && (
            <div className="card">
              <h4 style={{ margin: "0 0 12px", fontSize: "15px", color: "#0f172a" }}>
                Keyword Alignment Analysis
              </h4>

              {/* MATCHED KEYWORDS */}
              <div style={{ marginBottom: "14px" }}>
                <span style={{ fontSize: "13px", fontWeight: 700, color: "#166534", display: "block", marginBottom: "6px" }}>
                  ✓ Matched Keywords in Your Resume ({atsMatch.matchedKeywords.length})
                </span>
                {atsMatch.matchedKeywords.length > 0 ? (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {atsMatch.matchedKeywords.map((kw, idx) => (
                      <span key={idx} className="badge badge-verified" style={{ fontSize: "12px" }}>
                        ✓ {kw}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: "12px", color: "#64748b", margin: 0 }}>No matching technical keywords found.</p>
                )}
              </div>

              {/* MISSING KEYWORDS */}
              <div>
                <span style={{ fontSize: "13px", fontWeight: 700, color: "#991b1b", display: "block", marginBottom: "6px" }}>
                  ⚠️ Missing Keywords from Job Description ({atsMatch.missingKeywords.length})
                </span>
                {atsMatch.missingKeywords.length > 0 ? (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {atsMatch.missingKeywords.map((kw, idx) => (
                      <span key={idx} className="badge badge-unverified" style={{ fontSize: "12px" }}>
                        + {kw}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: "12px", color: "#166534", margin: 0 }}>Great job! All detected technical keywords are present in your resume.</p>
                )}
              </div>
            </div>
          )}

          {/* ACTIONABLE RECOMMENDATIONS & STRENGTHS */}
          <div className="card">
            <h4 style={{ margin: "0 0 12px", fontSize: "15px", color: "#0f172a" }}>
              Actionable Recommendations & Identified Strengths
            </h4>

            {atsQuality.strengths?.length > 0 && (
              <div style={{ marginBottom: "12px" }}>
                <strong style={{ fontSize: "13px", color: "#166534" }}>Key Strengths:</strong>
                <ul style={{ margin: "4px 0 0", paddingLeft: "18px", fontSize: "13px", color: "#334155" }}>
                  {atsQuality.strengths.map((str, idx) => (
                    <li key={idx} style={{ marginBottom: "3px" }}>{str}</li>
                  ))}
                </ul>
              </div>
            )}

            {atsQuality.recommendations?.length > 0 && (
              <div>
                <strong style={{ fontSize: "13px", color: "#b45309" }}>Improvement Suggestions:</strong>
                <ul style={{ margin: "4px 0 0", paddingLeft: "18px", fontSize: "13px", color: "#334155" }}>
                  {atsQuality.recommendations.map((rec, idx) => (
                    <li key={idx} style={{ marginBottom: "3px" }}>{rec}</li>
                  ))}
                  {atsMatch.suggestions?.map((sug, idx) => (
                    <li key={`jd-${idx}`} style={{ marginBottom: "3px" }}>{sug}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ResumeBuilderView;
