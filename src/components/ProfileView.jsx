import { useState, useMemo, useEffect } from "react";
import { ROLE_OPTIONS } from "../data/rolesData";
import {
  normalizeText,
  validateName,
  validateEmail,
  validatePhone,
  validateUrl,
  validateEducationForm,
  validateProjectForm,
  validateExperienceForm,
  validateCertificationForm,
  validateAchievementForm,
  validateFullProfile,
} from "../utils/profileValidators";

function ProfileView({ profile, onProfileChange, onSave, profileSaved: _profileSaved, setProfile, user }) {
  const [activeSection, setActiveSection] = useState("personal");
  const [clientErrors, setClientErrors] = useState({});

  // Save states: 'idle' | 'saving' | 'success' | 'error'
  const [saveStatus, setSaveStatus] = useState("idle");
  const [saveMessage, setSaveMessage] = useState("");

  // Live on-blur validation for top-level fields
  const handleBlurField = (fieldName) => {
    let result = { valid: true };
    if (fieldName === "name") result = validateName(profile.name);
    else if (fieldName === "email") result = validateEmail(profile.email);
    else if (fieldName === "phone") result = validatePhone(profile.phone);
    else if (fieldName === "linkedin") result = validateUrl(profile.linkedin, "LinkedIn profile");
    else if (fieldName === "github") result = validateUrl(profile.github, "GitHub profile");
    else if (fieldName === "portfolio") result = validateUrl(profile.portfolio, "Portfolio");

    if (!result.valid) {
      setClientErrors((prev) => ({ ...prev, [fieldName]: result.message }));
    }
  };

  // Helper to update any field on master profile (supporting both setProfile and onProfileChange)
  const updateField = (fieldName, value) => {
    if (setProfile) {
      setProfile((prev) => ({ ...prev, [fieldName]: value }));
    } else if (onProfileChange) {
      onProfileChange({ target: { name: fieldName, value } });
    }
    // Clear field-level error when user edits
    if (clientErrors[fieldName]) {
      setClientErrors((prev) => {
        const copy = { ...prev };
        delete copy[fieldName];
        return copy;
      });
    }
  };

  // Avatar initials
  const initials = profile.name
    ? profile.name
        .trim()
        .split(" ")
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "CP";

  // Calculate genuine profile completion percentage
  const completion = useMemo(() => {
    let score = 0;
    const checks = [];

    // 1. Personal Information (20%)
    let pScore = 0;
    if (normalizeText(profile.name).length >= 2) pScore += 6;
    if (validateEmail(profile.email).valid) pScore += 6;
    if (normalizeText(profile.phone)) pScore += 4;
    if (normalizeText(profile.location)) pScore += 2;
    if (normalizeText(profile.linkedin) || normalizeText(profile.github)) pScore += 2;
    score += pScore;
    checks.push({ label: "Personal Info", complete: pScore >= 16 });

    // 2. Career Target (15%)
    let cScore = 0;
    if (normalizeText(profile.targetRole)) cScore += 8;
    if (normalizeText(profile.careerGoal)) cScore += 4;
    if (normalizeText(profile.experienceLevel)) cScore += 3;
    score += cScore;
    checks.push({ label: "Target Role & Goals", complete: cScore >= 11 });

    // 3. Education (15%)
    const hasEdu =
      (Array.isArray(profile.educationHistory) && profile.educationHistory.length > 0) ||
      Boolean(normalizeText(profile.college) && normalizeText(profile.degree));
    if (hasEdu) score += 15;
    checks.push({ label: "Education", complete: hasEdu });

    // 4. Skills (20%)
    const skills = profile.technicalSkills || {};
    const filledCategories = Object.values(skills).filter(
      (arr) => Array.isArray(arr) && arr.length > 0
    ).length;
    if (filledCategories >= 2) score += 20;
    else if (filledCategories === 1) score += 10;
    checks.push({ label: "Technical Skills", complete: filledCategories >= 2 });

    // 5. Projects (15%)
    const hasProjects = Array.isArray(profile.projects) && profile.projects.length > 0;
    if (hasProjects) score += 15;
    checks.push({ label: "Projects", complete: hasProjects });

    // 6. Experience or Credentials (15%) - Fresher friendly (does not penalize freshers without work exp)
    const hasExp = Array.isArray(profile.workExperience) && profile.workExperience.length > 0;
    const hasCert = Array.isArray(profile.certifications) && profile.certifications.length > 0;
    const hasAch = Array.isArray(profile.achievements) && profile.achievements.length > 0;
    const isFresher =
      profile.experienceLevel === "Fresher / Entry Level" ||
      !profile.experienceLevel ||
      profile.workExperience?.length === 0;

    if (hasExp || hasCert || hasAch || (isFresher && hasProjects && hasEdu)) {
      score += 15;
    }
    checks.push({
      label: hasExp ? "Experience & Internships" : "Certifications & Achievements",
      complete: hasExp || hasCert || hasAch || (isFresher && hasProjects),
    });

    return { percentage: Math.min(100, score), checks };
  }, [profile]);

  // -------------------------------------------------------------------------
  // MODAL STATES FOR ADD / EDIT ENTRIES
  // -------------------------------------------------------------------------
  const [eduModal, setEduModal] = useState(false);
  const [editEduId, setEditEduId] = useState(null);
  const [eduForm, setEduForm] = useState({
    institution: "",
    degree: "",
    branch: "",
    startYear: "",
    graduationYear: "",
    score: "",
    academicAchievements: "",
    relevantCoursework: "",
  });
  const [eduFormErrors, setEduFormErrors] = useState({});

  const [projModal, setProjModal] = useState(false);
  const [editProjId, setEditProjId] = useState(null);
  const [projForm, setProjForm] = useState({
    title: "",
    description: "",
    technologies: "",
    role: "",
    keyFeatures: "",
    measurableOutcomes: "",
    githubUrl: "",
    liveUrl: "",
    duration: "",
  });
  const [projFormErrors, setProjFormErrors] = useState({});

  const [expModal, setExpModal] = useState(false);
  const [editExpId, setEditExpId] = useState(null);
  const [expForm, setExpForm] = useState({
    organization: "",
    title: "",
    employmentType: "Internship",
    startDate: "",
    endDate: "",
    responsibilities: "",
    achievements: "",
    technologies: "",
  });
  const [expFormErrors, setExpFormErrors] = useState({});

  const [certModal, setCertModal] = useState(false);
  const [editCertId, setEditCertId] = useState(null);
  const [certForm, setCertForm] = useState({
    name: "",
    issuer: "",
    issueDate: "",
    credentialId: "",
    credentialUrl: "",
  });
  const [certFormErrors, setCertFormErrors] = useState({});

  const [achModal, setAchModal] = useState(false);
  const [editAchId, setEditAchId] = useState(null);
  const [achForm, setAchForm] = useState({
    title: "",
    category: "Award",
    description: "",
    year: "",
  });
  const [achFormErrors, setAchFormErrors] = useState({});

  // Keyboard accessibility for modals (Escape key closes)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setEduModal(false);
        setProjModal(false);
        setExpModal(false);
        setCertModal(false);
        setAchModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // -------------------------------------------------------------------------
  // MASTER PROFILE SAVE HANDLER
  // -------------------------------------------------------------------------
  const handleSaveProfile = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (saveStatus === "saving") return;

    // 1. Full client validation
    const validation = validateFullProfile(profile);
    if (!validation.valid) {
      setClientErrors(validation.errors);
      setSaveStatus("error");
      setSaveMessage("Please fix the highlighted errors before saving your profile.");
      if (validation.firstErrorSection) {
        setActiveSection(validation.firstErrorSection);
      }
      return;
    }

    setClientErrors({});
    setSaveStatus("saving");
    setSaveMessage("Saving Master Profile changes to database...");

    try {
      if (onSave) {
        const result = await onSave(profile);
        setSaveStatus("success");
        setSaveMessage(result?.message || "Master Career Profile saved successfully!");
      } else {
        setSaveStatus("success");
        setSaveMessage("Profile saved successfully!");
      }
      setTimeout(() => {
        setSaveStatus("idle");
      }, 4500);
    } catch (err) {
      console.error("[ProfileView] Save failed:", err);
      setSaveStatus("error");
      setSaveMessage(
        err?.message ||
          "Failed to save profile to the server. Please verify your network connection and try again."
      );
    }
  };

  // -------------------------------------------------------------------------
  // EDUCATION HANDLERS
  // -------------------------------------------------------------------------
  const handleOpenAddEdu = () => {
    setEditEduId(null);
    setEduForm({
      institution: "",
      degree: "",
      branch: "",
      startYear: "",
      graduationYear: "",
      score: "",
      academicAchievements: "",
      relevantCoursework: "",
    });
    setEduFormErrors({});
    setEduModal(true);
  };

  const handleEditEdu = (edu) => {
    setEditEduId(edu.id);
    setEduForm({ ...edu });
    setEduFormErrors({});
    setEduModal(true);
  };

  const handleSaveEdu = (e) => {
    e.preventDefault();
    const val = validateEducationForm(eduForm);
    if (!val.valid) {
      setEduFormErrors(val.errors);
      return;
    }

    const history = Array.isArray(profile.educationHistory) ? [...profile.educationHistory] : [];
    if (editEduId) {
      const idx = history.findIndex((i) => i.id === editEduId);
      if (idx > -1) history[idx] = { ...eduForm, id: editEduId };
    } else {
      history.push({ ...eduForm, id: `edu-${Date.now()}` });
    }
    updateField("educationHistory", history);

    // Keep legacy top-level fields synced with primary education
    if (history.length > 0) {
      updateField("college", history[0].institution || profile.college);
      updateField("degree", history[0].degree || profile.degree);
      updateField("branch", history[0].branch || profile.branch);
      updateField("graduationYear", history[0].graduationYear || profile.graduationYear);
      updateField("cgpa", history[0].score || profile.cgpa);
    }
    setEduModal(false);
  };

  const handleDeleteEdu = (id) => {
    if (!window.confirm("Are you sure you want to delete this education entry?")) return;
    const history = (profile.educationHistory || []).filter((i) => i.id !== id);
    updateField("educationHistory", history);
  };

  // -------------------------------------------------------------------------
  // PROJECT HANDLERS
  // -------------------------------------------------------------------------
  const handleOpenAddProj = () => {
    setEditProjId(null);
    setProjForm({
      title: "",
      description: "",
      technologies: "",
      role: "",
      keyFeatures: "",
      measurableOutcomes: "",
      githubUrl: "",
      liveUrl: "",
      duration: "",
    });
    setProjFormErrors({});
    setProjModal(true);
  };

  const handleEditProj = (proj) => {
    setEditProjId(proj.id);
    setProjForm({ ...proj });
    setProjFormErrors({});
    setProjModal(true);
  };

  const handleSaveProj = (e) => {
    e.preventDefault();
    const val = validateProjectForm(projForm);
    if (!val.valid) {
      setProjFormErrors(val.errors);
      return;
    }

    const projs = Array.isArray(profile.projects) ? [...profile.projects] : [];
    if (editProjId) {
      const idx = projs.findIndex((i) => i.id === editProjId);
      if (idx > -1) projs[idx] = { ...projForm, id: editProjId };
    } else {
      projs.push({ ...projForm, id: `proj-${Date.now()}` });
    }
    updateField("projects", projs);
    setProjModal(false);
  };

  const handleDeleteProj = (id) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    const projs = (profile.projects || []).filter((i) => i.id !== id);
    updateField("projects", projs);
  };

  // -------------------------------------------------------------------------
  // WORK EXPERIENCE HANDLERS
  // -------------------------------------------------------------------------
  const handleOpenAddExp = () => {
    setEditExpId(null);
    setExpForm({
      organization: "",
      title: "",
      employmentType: "Internship",
      startDate: "",
      endDate: "",
      responsibilities: "",
      achievements: "",
      technologies: "",
    });
    setExpFormErrors({});
    setExpModal(true);
  };

  const handleEditExp = (exp) => {
    setEditExpId(exp.id);
    setExpForm({ ...exp });
    setExpFormErrors({});
    setExpModal(true);
  };

  const handleSaveExp = (e) => {
    e.preventDefault();
    const val = validateExperienceForm(expForm);
    if (!val.valid) {
      setExpFormErrors(val.errors);
      return;
    }

    const list = Array.isArray(profile.workExperience) ? [...profile.workExperience] : [];
    if (editExpId) {
      const idx = list.findIndex((i) => i.id === editExpId);
      if (idx > -1) list[idx] = { ...expForm, id: editExpId };
    } else {
      list.push({ ...expForm, id: `exp-${Date.now()}` });
    }
    updateField("workExperience", list);
    setExpModal(false);
  };

  const handleDeleteExp = (id) => {
    if (!window.confirm("Are you sure you want to delete this experience record?")) return;
    const list = (profile.workExperience || []).filter((i) => i.id !== id);
    updateField("workExperience", list);
  };

  // -------------------------------------------------------------------------
  // CERTIFICATIONS HANDLERS
  // -------------------------------------------------------------------------
  const handleOpenAddCert = () => {
    setEditCertId(null);
    setCertForm({
      name: "",
      issuer: "",
      issueDate: "",
      credentialId: "",
      credentialUrl: "",
    });
    setCertFormErrors({});
    setCertModal(true);
  };

  const handleEditCert = (c) => {
    setEditCertId(c.id);
    setCertForm({ ...c });
    setCertFormErrors({});
    setCertModal(true);
  };

  const handleSaveCert = (e) => {
    e.preventDefault();
    const val = validateCertificationForm(certForm);
    if (!val.valid) {
      setCertFormErrors(val.errors);
      return;
    }

    const list = Array.isArray(profile.certifications) ? [...profile.certifications] : [];
    if (editCertId) {
      const idx = list.findIndex((i) => i.id === editCertId);
      if (idx > -1) list[idx] = { ...certForm, id: editCertId };
    } else {
      list.push({ ...certForm, id: `cert-${Date.now()}` });
    }
    updateField("certifications", list);
    setCertModal(false);
  };

  const handleDeleteCert = (id) => {
    if (!window.confirm("Are you sure you want to delete this certification?")) return;
    const list = (profile.certifications || []).filter((i) => i.id !== id);
    updateField("certifications", list);
  };

  // -------------------------------------------------------------------------
  // ACHIEVEMENTS HANDLERS
  // -------------------------------------------------------------------------
  const handleOpenAddAch = () => {
    setEditAchId(null);
    setAchForm({
      title: "",
      category: "Award",
      description: "",
      year: "",
    });
    setAchFormErrors({});
    setAchModal(true);
  };

  const handleEditAch = (a) => {
    setEditAchId(a.id);
    setAchForm({ ...a });
    setAchFormErrors({});
    setAchModal(true);
  };

  const handleSaveAch = (e) => {
    e.preventDefault();
    const val = validateAchievementForm(achForm);
    if (!val.valid) {
      setAchFormErrors(val.errors);
      return;
    }

    const list = Array.isArray(profile.achievements) ? [...profile.achievements] : [];
    if (editAchId) {
      const idx = list.findIndex((i) => i.id === editAchId);
      if (idx > -1) list[idx] = { ...achForm, id: editAchId };
    } else {
      list.push({ ...achForm, id: `ach-${Date.now()}` });
    }
    updateField("achievements", list);
    setAchModal(false);
  };

  const handleDeleteAch = (id) => {
    if (!window.confirm("Are you sure you want to delete this achievement?")) return;
    const list = (profile.achievements || []).filter((i) => i.id !== id);
    updateField("achievements", list);
  };

  // -------------------------------------------------------------------------
  // CATEGORIZED TECHNICAL SKILLS MANAGEMENT
  // -------------------------------------------------------------------------
  const handleSkillStringChange = (categoryKey, text) => {
    const rawItems = text.split(",").map((s) => s.trim()).filter(Boolean);
    // Deduplicate case-insensitively
    const seen = new Set();
    const cleanItems = [];
    for (const item of rawItems) {
      const lower = item.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        cleanItems.push(item);
      }
    }
    const updated = {
      ...(profile.technicalSkills || {}),
      [categoryKey]: cleanItems,
    };
    updateField("technicalSkills", updated);
  };

  const handleRemoveSkill = (categoryKey, skillToRemove) => {
    const existing = profile.technicalSkills?.[categoryKey] || [];
    const updatedList = existing.filter(
      (s) => s.toLowerCase() !== skillToRemove.toLowerCase()
    );
    const updated = {
      ...(profile.technicalSkills || {}),
      [categoryKey]: updatedList,
    };
    updateField("technicalSkills", updated);
  };

  const getSkillsText = (categoryKey) => {
    const items = profile.technicalSkills?.[categoryKey];
    return Array.isArray(items) ? items.join(", ") : "";
  };

  return (
    <div className="feature-page profile-page">
      {/* HEADER SECTION */}
      <div className="profile-heading">
        <div>
          <div className="profile-eyebrow">CAREER MASTER PROFILE</div>
          <h2>Student Master Profile</h2>
          <p>
            Your comprehensive, centralized career identity. This information connects directly to
            your ATS Resume Builder, readiness score, and placement analytics.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <button
            type="button"
            className="primary-btn"
            style={{ margin: 0, padding: "9px 18px", fontSize: "13px" }}
            onClick={handleSaveProfile}
            disabled={saveStatus === "saving"}
          >
            {saveStatus === "saving" ? "⏳ Saving..." : "💾 Save Changes"}
          </button>
          <div className="profile-avatar">{initials}</div>
        </div>
      </div>

      {/* FEEDBACK STATUS BANNER */}
      {saveStatus !== "idle" && (
        <div className={`profile-feedback-banner ${saveStatus}`}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span>
              {saveStatus === "saving" && "⏳"}
              {saveStatus === "success" && "✅"}
              {saveStatus === "error" && "⚠️"}
            </span>
            <span>{saveMessage}</span>
          </div>
          {saveStatus !== "saving" && (
            <button
              type="button"
              className="profile-banner-close-btn"
              onClick={() => setSaveStatus("idle")}
              aria-label="Dismiss message"
            >
              ✕
            </button>
          )}
        </div>
      )}

      {/* PROFILE COMPLETION BANNER */}
      <div className="profile-completion-card">
        <div className="completion-header">
          <div>
            <h3>Profile Completeness</h3>
            <p style={{ margin: "2px 0 0", fontSize: "12.5px", color: "#64748b" }}>
              Complete all sections to maximize your ATS match accuracy and career readiness score.
            </p>
          </div>
          <span
            style={{
              font: "700 22px 'Space Grotesk', sans-serif",
              color: completion.percentage >= 80 ? "#15803d" : "#354fda",
            }}
          >
            {completion.percentage}%
          </span>
        </div>

        <div className="progress-bar-bg" style={{ height: "10px", margin: "10px 0 14px" }}>
          <div
            className="progress-bar-fill"
            style={{
              width: `${completion.percentage}%`,
              background: completion.percentage >= 80 ? "#16a34a" : "#354fda",
              transition: "width 0.4s ease",
            }}
          />
        </div>

        <div className="completion-pills">
          {completion.checks.map((c, i) => (
            <span
              key={i}
              className={`completion-pill ${c.complete ? "done" : "todo"}`}
            >
              <span>{c.complete ? "✓" : "○"}</span>
              <span>{c.label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* SECTION NAVIGATION PILLS */}
      <div className="profile-nav-pills" role="tablist" aria-label="Profile Sections">
        {[
          { id: "personal", label: "👤 Personal & Contact" },
          { id: "career", label: "🎯 Target Role & Goals" },
          { id: "education", label: "🎓 Education History" },
          { id: "skills", label: "⚡ Technical Skills" },
          { id: "projects", label: "💼 Projects" },
          { id: "experience", label: "🏢 Experience / Internships" },
          { id: "certifications", label: "📜 Certifications" },
          { id: "achievements", label: "🏆 Achievements" },
          { id: "additional", label: "🌐 Additional Info" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeSection === tab.id}
            className={`profile-nav-btn ${activeSection === tab.id ? "active" : ""}`}
            onClick={() => setActiveSection(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* =========================================================================
          SECTION 1: PERSONAL & CONTACT INFORMATION
          ========================================================================= */}
      {activeSection === "personal" && (
        <div className="card profile-section-card">
          <div className="card-header">
            <div>
              <h3>Personal Information & Online Profiles</h3>
              <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                Contact details used for verification, dashboard identity, and your ATS resume header.
              </p>
            </div>
          </div>

          <div className="profile-fields" style={{ marginTop: "18px" }}>
            <div className="profile-field">
              <label htmlFor="name">
                Full Name <span className="required-star">*</span>
              </label>
              <input
                id="name"
                type="text"
                name="name"
                value={profile.name || ""}
                onChange={(e) => updateField("name", e.target.value)}
                onBlur={() => handleBlurField("name")}
                placeholder="e.g. Rahul Sharma"
                className={clientErrors.name ? "input-error" : ""}
                required
              />
              {clientErrors.name && (
                <span className="field-error">⚠️ {clientErrors.name}</span>
              )}
            </div>

            <div className="profile-field">
              <label htmlFor="email">
                Professional Email Address <span className="required-star">*</span>
              </label>
              <input
                id="email"
                type="email"
                name="email"
                value={profile.email || ""}
                onChange={(e) => updateField("email", e.target.value)}
                onBlur={() => handleBlurField("email")}
                placeholder="e.g. rahul.sharma@example.com"
                className={clientErrors.email ? "input-error" : ""}
                required
              />
              {clientErrors.email && (
                <span className="field-error">⚠️ {clientErrors.email}</span>
              )}
              {user && (
                <span className="field-hint">
                  ℹ️ Authenticated Account: <strong>{user.email}</strong>. (Your login identity is
                  preserved; this contact email appears on resumes and placement communications.)
                </span>
              )}
            </div>

            <div className="profile-field">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                type="tel"
                name="phone"
                value={profile.phone || ""}
                onChange={(e) => updateField("phone", e.target.value)}
                onBlur={() => handleBlurField("phone")}
                placeholder="e.g. +91 98765 43210"
                className={clientErrors.phone ? "input-error" : ""}
              />
              {clientErrors.phone ? (
                <span className="field-error">⚠️ {clientErrors.phone}</span>
              ) : (
                <span className="field-hint">Include country code (e.g. +91, +1) if applicable.</span>
              )}
            </div>

            <div className="profile-field">
              <label htmlFor="location">City / Location</label>
              <input
                id="location"
                type="text"
                name="location"
                value={profile.location || ""}
                onChange={(e) => updateField("location", e.target.value)}
                placeholder="e.g. Bangalore, Karnataka, India"
              />
              <span className="field-hint">e.g. City, State or Metro Area</span>
            </div>

            <div className="profile-field">
              <label htmlFor="linkedin">LinkedIn Profile URL</label>
              <input
                id="linkedin"
                type="url"
                name="linkedin"
                value={profile.linkedin || ""}
                onChange={(e) => updateField("linkedin", e.target.value)}
                onBlur={() => handleBlurField("linkedin")}
                placeholder="https://linkedin.com/in/username"
                className={clientErrors.linkedin ? "input-error" : ""}
              />
              {clientErrors.linkedin && (
                <span className="field-error">⚠️ {clientErrors.linkedin}</span>
              )}
            </div>

            <div className="profile-field">
              <label htmlFor="github">GitHub Profile URL</label>
              <input
                id="github"
                type="url"
                name="github"
                value={profile.github || ""}
                onChange={(e) => updateField("github", e.target.value)}
                onBlur={() => handleBlurField("github")}
                placeholder="https://github.com/username"
                className={clientErrors.github ? "input-error" : ""}
              />
              {clientErrors.github && (
                <span className="field-error">⚠️ {clientErrors.github}</span>
              )}
            </div>

            <div className="profile-field">
              <label htmlFor="portfolio">Portfolio / Personal Website</label>
              <input
                id="portfolio"
                type="url"
                name="portfolio"
                value={profile.portfolio || ""}
                onChange={(e) => updateField("portfolio", e.target.value)}
                onBlur={() => handleBlurField("portfolio")}
                placeholder="https://yourportfolio.dev"
                className={clientErrors.portfolio ? "input-error" : ""}
              />
              {clientErrors.portfolio && (
                <span className="field-error">⚠️ {clientErrors.portfolio}</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 2: TARGET ROLE & CAREER GOALS
          ========================================================================= */}
      {activeSection === "career" && (
        <div className="card profile-section-card">
          <div className="card-header">
            <div>
              <h3>Target Career Role & Preferences</h3>
              <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                Defines the single source of truth for your readiness score, skill analysis, and
                career roadmap.
              </p>
            </div>
          </div>

          <div className="profile-fields" style={{ marginTop: "18px" }}>
            <div className="profile-field">
              <label htmlFor="targetRole">
                Target Job Role <span className="required-star">*</span>
              </label>
              <select
                id="targetRole"
                name="targetRole"
                value={profile.targetRole || ""}
                onChange={(e) => updateField("targetRole", e.target.value)}
                className={clientErrors.targetRole ? "input-error" : ""}
                required
              >
                <option value="">-- Select Your Target Role --</option>
                {ROLE_OPTIONS.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
              {clientErrors.targetRole && (
                <span className="field-error">⚠️ {clientErrors.targetRole}</span>
              )}
            </div>

            <div className="profile-field">
              <label htmlFor="experienceLevel">Experience Level</label>
              <select
                id="experienceLevel"
                name="experienceLevel"
                value={profile.experienceLevel || ""}
                onChange={(e) => updateField("experienceLevel", e.target.value)}
              >
                <option value="">-- Select Experience Level --</option>
                <option value="Fresher / Entry Level">Fresher / Final Year Student</option>
                <option value="0-1 Years">0–1 Years (Internships / Junior)</option>
                <option value="1-3 Years">1–3 Years (Early Career)</option>
                <option value="3+ Years">3+ Years (Experienced)</option>
              </select>
            </div>

            <div className="profile-field">
              <label htmlFor="workArrangement">Work Arrangement Preference</label>
              <select
                id="workArrangement"
                name="workArrangement"
                value={profile.workArrangement || "Flexible"}
                onChange={(e) => updateField("workArrangement", e.target.value)}
              >
                <option value="Flexible">Flexible (Any Arrangement)</option>
                <option value="Remote">Remote Only</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site Only</option>
              </select>
            </div>

            <div className="profile-field">
              <label htmlFor="preferredLocation">Preferred Work City / Region</label>
              <input
                id="preferredLocation"
                type="text"
                name="preferredLocation"
                value={profile.preferredLocation || ""}
                onChange={(e) => updateField("preferredLocation", e.target.value)}
                placeholder="e.g. Bangalore, Hyderabad, Pune, Remote"
              />
            </div>

            <div className="profile-field" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="careerGoal">Professional Summary / Career Statement</label>
              <textarea
                id="careerGoal"
                name="careerGoal"
                rows={3}
                value={profile.careerGoal || ""}
                onChange={(e) => updateField("careerGoal", e.target.value)}
                placeholder="e.g. Passionate software engineering student with strong foundations in Data Structures and full-stack development, seeking an entry-level developer role..."
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "10px",
                  border: "1.5px solid #dce2e9",
                  fontFamily: "inherit",
                  fontSize: "13.5px",
                }}
              />
              <span className="field-hint">
                This statement synchronizes with your ATS Resume Professional Summary section.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 3: EDUCATION HISTORY
          ========================================================================= */}
      {activeSection === "education" && (
        <div className="card profile-section-card">
          <div className="card-header">
            <div>
              <h3>Education & Academic History</h3>
              <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                Add your university degrees, diplomas, or secondary schooling records.
              </p>
            </div>
            <button
              type="button"
              className="primary-btn"
              style={{ margin: 0, fontSize: "13px" }}
              onClick={handleOpenAddEdu}
            >
              + Add Education
            </button>
          </div>

          <div style={{ marginTop: "18px" }}>
            {(!profile.educationHistory || profile.educationHistory.length === 0) ? (
              <div className="empty-state-card">
                <span className="empty-icon">🎓</span>
                <h4>No Education Entries Added</h4>
                <p>Add your college degree, specialization, and academic scores.</p>
                <button type="button" className="secondary-btn" onClick={handleOpenAddEdu}>
                  + Add First Education Entry
                </button>
              </div>
            ) : (
              profile.educationHistory.map((edu) => (
                <div key={edu.id} className="entry-item-card">
                  <div className="entry-header">
                    <div>
                      <h4 className="entry-title">
                        {edu.degree} {edu.branch ? `in ${edu.branch}` : ""}
                        {edu.score && <span className="entry-badge-score">{edu.score}</span>}
                      </h4>
                      <div className="entry-meta">
                        {edu.institution}{" "}
                        {edu.graduationYear
                          ? `| ${edu.startYear ? `${edu.startYear} – ` : ""}${edu.graduationYear}`
                          : ""}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        type="button"
                        className="admin-btn-secondary"
                        onClick={() => handleEditEdu(edu)}
                        title="Edit entry"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn-danger"
                        onClick={() => handleDeleteEdu(edu.id)}
                        title="Delete entry"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                  {edu.relevantCoursework && (
                    <p style={{ margin: "6px 0 0", fontSize: "12.5px", color: "#475569" }}>
                      <strong>Coursework:</strong> {edu.relevantCoursework}
                    </p>
                  )}
                  {edu.academicAchievements && (
                    <p style={{ margin: "4px 0 0", fontSize: "12.5px", color: "#475569" }}>
                      <strong>Achievements:</strong> {edu.academicAchievements}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 4: CATEGORIZED TECHNICAL SKILLS
          ========================================================================= */}
      {activeSection === "skills" && (
        <div className="card profile-section-card">
          <div className="card-header">
            <div>
              <h3>Categorized Technical Skills</h3>
              <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                Organize your skills into ATS categories. Type skills separated by commas, or remove
                skills using the chips.
              </p>
            </div>
          </div>

          <div style={{ display: "grid", gap: "16px", marginTop: "18px" }}>
            {[
              {
                key: "languages",
                label: "Programming Languages",
                placeholder: "e.g. JavaScript, TypeScript, Python, Java, C++, Go",
              },
              {
                key: "frontend",
                label: "Frontend Technologies & UI",
                placeholder: "e.g. React.js, Next.js, Redux, Tailwind CSS, HTML5, CSS3",
              },
              {
                key: "backend",
                label: "Backend Technologies & APIs",
                placeholder: "e.g. Node.js, Express.js, RESTful APIs, GraphQL, Spring Boot",
              },
              {
                key: "databases",
                label: "Databases & Storage",
                placeholder: "e.g. MongoDB, PostgreSQL, MySQL, Redis, Mongoose",
              },
              {
                key: "frameworks",
                label: "Frameworks, Libraries & Testing",
                placeholder: "e.g. Vite, Prisma, Jest, Cypress, Material-UI",
              },
              {
                key: "tools",
                label: "Developer Tools & Cloud",
                placeholder: "e.g. Git, GitHub, Docker, Postman, AWS, Linux, VS Code",
              },
              {
                key: "other",
                label: "Core CS & Methodologies",
                placeholder: "e.g. Agile/Scrum, CI/CD, Data Structures & Algorithms, System Design",
              },
            ].map((cat) => {
              const currentSkills = profile.technicalSkills?.[cat.key] || [];
              return (
                <div key={cat.key} className="skill-cat-row">
                  <div className="skill-cat-header">
                    <h4 className="skill-cat-title">
                      <span>{cat.label}</span>
                      <span className="badge badge-active" style={{ fontSize: "11px" }}>
                        {currentSkills.length} {currentSkills.length === 1 ? "skill" : "skills"}
                      </span>
                    </h4>
                  </div>
                  <input
                    type="text"
                    value={getSkillsText(cat.key)}
                    onChange={(e) => handleSkillStringChange(cat.key, e.target.value)}
                    placeholder={cat.placeholder}
                    className="auth-input"
                    aria-label={cat.label}
                  />

                  {currentSkills.length > 0 && (
                    <div className="skill-chips-wrap">
                      {currentSkills.map((skill, idx) => (
                        <span key={idx} className="skill-tag-chip">
                          {skill}
                          <button
                            type="button"
                            className="skill-tag-remove"
                            onClick={() => handleRemoveSkill(cat.key, skill)}
                            title={`Remove ${skill}`}
                            aria-label={`Remove ${skill}`}
                          >
                            ✕
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 5: PROJECTS
          ========================================================================= */}
      {activeSection === "projects" && (
        <div className="card profile-section-card">
          <div className="card-header">
            <div>
              <h3>Technical & Academic Projects</h3>
              <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                Highlight software projects with measurable outcomes, key technologies, and code links.
              </p>
            </div>
            <button
              type="button"
              className="primary-btn"
              style={{ margin: 0, fontSize: "13px" }}
              onClick={handleOpenAddProj}
            >
              + Add Project
            </button>
          </div>

          <div style={{ marginTop: "18px" }}>
            {(!profile.projects || profile.projects.length === 0) ? (
              <div className="empty-state-card">
                <span className="empty-icon">💼</span>
                <h4>No Projects Added Yet</h4>
                <p>Showcase projects you have built to boost your resume and readiness rating.</p>
                <button type="button" className="secondary-btn" onClick={handleOpenAddProj}>
                  + Add First Project
                </button>
              </div>
            ) : (
              profile.projects.map((proj) => (
                <div key={proj.id} className="entry-item-card">
                  <div className="entry-header">
                    <div>
                      <h4 className="entry-title">{proj.title}</h4>
                      <div className="entry-meta">
                        {proj.role ? `${proj.role} • ` : ""}
                        {proj.technologies ? `${proj.technologies}` : ""}
                        {proj.duration ? ` | ${proj.duration}` : ""}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        type="button"
                        className="admin-btn-secondary"
                        onClick={() => handleEditProj(proj)}
                        title="Edit project"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn-danger"
                        onClick={() => handleDeleteProj(proj.id)}
                        title="Delete project"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>

                  <p style={{ margin: "8px 0 0", fontSize: "13px", color: "#334155", lineHeight: "1.5" }}>
                    {proj.description}
                  </p>

                  {proj.measurableOutcomes && (
                    <p style={{ margin: "6px 0 0", fontSize: "12.5px", color: "#166534" }}>
                      <strong>Impact:</strong> {proj.measurableOutcomes}
                    </p>
                  )}

                  <div style={{ display: "flex", gap: "16px", marginTop: "10px", fontSize: "12px" }}>
                    {proj.githubUrl && (
                      <a
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: "#2563eb", fontWeight: 600, textDecoration: "none" }}
                      >
                        📦 GitHub Repository ↗
                      </a>
                    )}
                    {proj.liveUrl && (
                      <a
                        href={proj.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: "#16a34a", fontWeight: 600, textDecoration: "none" }}
                      >
                        🌐 Live Demo ↗
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 6: WORK EXPERIENCE & INTERNSHIPS
          ========================================================================= */}
      {activeSection === "experience" && (
        <div className="card profile-section-card">
          <div className="card-header">
            <div>
              <h3>Work Experience & Internships</h3>
              <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                Add your full-time, part-time, or summer internship experiences. (Optional for freshers)
              </p>
            </div>
            <button
              type="button"
              className="primary-btn"
              style={{ margin: 0, fontSize: "13px" }}
              onClick={handleOpenAddExp}
            >
              + Add Experience
            </button>
          </div>

          <div style={{ marginTop: "18px" }}>
            {(!profile.workExperience || profile.workExperience.length === 0) ? (
              <div className="empty-state-card">
                <span className="empty-icon">🏢</span>
                <h4>No Work Experience Records</h4>
                <p>
                  Freshers and entry-level students do not require formal work experience. If you
                  have completed an internship or freelance project, you can add it here.
                </p>
                <button type="button" className="secondary-btn" onClick={handleOpenAddExp}>
                  + Add Internship / Experience
                </button>
              </div>
            ) : (
              profile.workExperience.map((exp) => (
                <div key={exp.id} className="entry-item-card">
                  <div className="entry-header">
                    <div>
                      <h4 className="entry-title">
                        {exp.title} at {exp.organization}
                        <span className="badge badge-active" style={{ marginLeft: "8px", fontSize: "11px" }}>
                          {exp.employmentType || "Internship"}
                        </span>
                      </h4>
                      <div className="entry-meta">
                        {[exp.startDate, exp.endDate].filter(Boolean).join(" – ") || "Period not set"}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        type="button"
                        className="admin-btn-secondary"
                        onClick={() => handleEditExp(exp)}
                        title="Edit record"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn-danger"
                        onClick={() => handleDeleteExp(exp.id)}
                        title="Delete record"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>

                  {exp.responsibilities && (
                    <p style={{ margin: "8px 0 0", fontSize: "13px", color: "#334155", lineHeight: "1.5" }}>
                      {exp.responsibilities}
                    </p>
                  )}
                  {exp.achievements && (
                    <p style={{ margin: "6px 0 0", fontSize: "12.5px", color: "#166534" }}>
                      <strong>Key Achievements:</strong> {exp.achievements}
                    </p>
                  )}
                  {exp.technologies && (
                    <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#64748b" }}>
                      <strong>Technologies:</strong> {exp.technologies}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 7: CERTIFICATIONS
          ========================================================================= */}
      {activeSection === "certifications" && (
        <div className="card profile-section-card">
          <div className="card-header">
            <div>
              <h3>Licenses & Certifications</h3>
              <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                Add verified credentials from AWS, Google Cloud, Coursera, HackerRank, or other providers.
              </p>
            </div>
            <button
              type="button"
              className="primary-btn"
              style={{ margin: 0, fontSize: "13px" }}
              onClick={handleOpenAddCert}
            >
              + Add Certification
            </button>
          </div>

          <div style={{ marginTop: "18px" }}>
            {(!profile.certifications || profile.certifications.length === 0) ? (
              <div className="empty-state-card">
                <span className="empty-icon">📜</span>
                <h4>No Certifications Listed</h4>
                <p>Certifications validate your specialized skills to prospective recruiters.</p>
                <button type="button" className="secondary-btn" onClick={handleOpenAddCert}>
                  + Add Certification
                </button>
              </div>
            ) : (
              profile.certifications.map((c) => (
                <div key={c.id} className="entry-item-card">
                  <div className="entry-header">
                    <div>
                      <h4 className="entry-title">{c.name}</h4>
                      <div className="entry-meta">
                        {c.issuer} {c.issueDate ? `| Issued: ${c.issueDate}` : ""}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        type="button"
                        className="admin-btn-secondary"
                        onClick={() => handleEditCert(c)}
                        title="Edit certification"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn-danger"
                        onClick={() => handleDeleteCert(c.id)}
                        title="Delete certification"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>

                  {c.credentialId && (
                    <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#64748b" }}>
                      Credential ID: <code>{c.credentialId}</code>
                    </p>
                  )}
                  {c.credentialUrl && (
                    <a
                      href={c.credentialUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: "inline-block",
                        marginTop: "6px",
                        fontSize: "12px",
                        color: "#2563eb",
                        fontWeight: 600,
                        textDecoration: "none",
                      }}
                    >
                      Verify Credential ↗
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 8: ACHIEVEMENTS & EXTRACURRICULARS
          ========================================================================= */}
      {activeSection === "achievements" && (
        <div className="card profile-section-card">
          <div className="card-header">
            <div>
              <h3>Honors, Awards & Extracurriculars</h3>
              <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                Hackathons, coding contest ranks, leadership roles, or college club contributions.
              </p>
            </div>
            <button
              type="button"
              className="primary-btn"
              style={{ margin: 0, fontSize: "13px" }}
              onClick={handleOpenAddAch}
            >
              + Add Achievement
            </button>
          </div>

          <div style={{ marginTop: "18px" }}>
            {(!profile.achievements || profile.achievements.length === 0) ? (
              <div className="empty-state-card">
                <span className="empty-icon">🏆</span>
                <h4>No Achievements Added Yet</h4>
                <p>Highlight your competitive achievements and extracurricular distinctions.</p>
                <button type="button" className="secondary-btn" onClick={handleOpenAddAch}>
                  + Add Achievement
                </button>
              </div>
            ) : (
              profile.achievements.map((a) => (
                <div key={a.id} className="entry-item-card">
                  <div className="entry-header">
                    <div>
                      <h4 className="entry-title">
                        {a.title}
                        <span className="badge badge-active" style={{ marginLeft: "8px", fontSize: "11px" }}>
                          {a.category}
                        </span>
                      </h4>
                      <div className="entry-meta">{a.year ? `Year: ${a.year}` : ""}</div>
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        type="button"
                        className="admin-btn-secondary"
                        onClick={() => handleEditAch(a)}
                        title="Edit achievement"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn-danger"
                        onClick={() => handleDeleteAch(a.id)}
                        title="Delete achievement"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                  {a.description && (
                    <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#334155" }}>
                      {a.description}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 9: ADDITIONAL INFORMATION
          ========================================================================= */}
      {activeSection === "additional" && (
        <div className="card profile-section-card">
          <div className="card-header">
            <div>
              <h3>Additional Information</h3>
              <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                Spoken languages, technical interests, and additional placement notes.
              </p>
            </div>
          </div>

          <div className="profile-fields" style={{ marginTop: "18px" }}>
            <div className="profile-field" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="addl-languages">Languages Known (Comma Separated)</label>
              <input
                id="addl-languages"
                type="text"
                value={(profile.additionalInfo?.languages || []).join(", ")}
                onChange={(e) => {
                  const raw = e.target.value.split(",").map((s) => s.trim()).filter(Boolean);
                  const seen = new Set();
                  const langs = [];
                  for (const l of raw) {
                    if (!seen.has(l.toLowerCase())) {
                      seen.add(l.toLowerCase());
                      langs.push(l);
                    }
                  }
                  updateField("additionalInfo", {
                    ...(profile.additionalInfo || {}),
                    languages: langs,
                  });
                }}
                placeholder="e.g. English (Fluent), Hindi (Native), Spanish (Elementary)"
                className="auth-input"
              />
              <span className="field-hint">e.g. Language (Proficiency Level)</span>
            </div>

            <div className="profile-field" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="addl-interests">Technical & Domain Interests</label>
              <input
                id="addl-interests"
                type="text"
                value={(profile.additionalInfo?.interests || []).join(", ")}
                onChange={(e) => {
                  const raw = e.target.value.split(",").map((s) => s.trim()).filter(Boolean);
                  const seen = new Set();
                  const interests = [];
                  for (const item of raw) {
                    if (!seen.has(item.toLowerCase())) {
                      seen.add(item.toLowerCase());
                      interests.push(item);
                    }
                  }
                  updateField("additionalInfo", {
                    ...(profile.additionalInfo || {}),
                    interests,
                  });
                }}
                placeholder="e.g. Open Source, Cloud Architecture, Artificial Intelligence, Distributed Systems"
                className="auth-input"
              />
            </div>

            <div className="profile-field" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="addl-other">Other Professional Notes</label>
              <textarea
                id="addl-other"
                rows={3}
                value={profile.additionalInfo?.otherInfo || ""}
                onChange={(e) => {
                  updateField("additionalInfo", {
                    ...(profile.additionalInfo || {}),
                    otherInfo: e.target.value,
                  });
                }}
                placeholder="e.g. Available for immediate joining for a 6-month internship or full-time placement."
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "10px",
                  border: "1.5px solid #dce2e9",
                  fontFamily: "inherit",
                  fontSize: "13.5px",
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM ACTION BAR */}
      <div className="profile-bottom-save-bar">
        <div>
          <strong style={{ fontSize: "15px", color: "#0f172a" }}>Ready to save changes?</strong>
          <p style={{ margin: "2px 0 0", fontSize: "12.5px", color: "#64748b" }}>
            Updates persist to MongoDB Atlas and synchronize with your ATS Resume Builder.
          </p>
        </div>
        <button
          type="button"
          className="primary-btn"
          style={{ margin: 0, minWidth: "180px" }}
          onClick={handleSaveProfile}
          disabled={saveStatus === "saving"}
        >
          {saveStatus === "saving" ? "⏳ Saving Changes..." : "💾 Save Master Profile"}
        </button>
      </div>

      {/* =========================================================================
          MODALS FOR ADD / EDIT ENTRIES
          ========================================================================= */}

      {/* EDUCATION MODAL */}
      {eduModal && (
        <div className="auth-overlay" onClick={() => setEduModal(false)}>
          <div
            className="auth-modal"
            style={{ maxWidth: "600px", maxHeight: "88vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="edu-modal-title"
          >
            <button
              type="button"
              className="auth-close-btn"
              onClick={() => setEduModal(false)}
              aria-label="Close modal"
            >
              ✕
            </button>
            <div className="auth-header">
              <h3 id="edu-modal-title">{editEduId ? "Edit Education" : "Add Education"}</h3>
              <p>Degree, institution, and academic marks.</p>
            </div>
            <form onSubmit={handleSaveEdu} className="auth-form">
              <div className="form-group">
                <label htmlFor="edu-institution">
                  Institution / College Name <span className="required-star">*</span>
                </label>
                <input
                  id="edu-institution"
                  type="text"
                  required
                  value={eduForm.institution}
                  onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
                  placeholder="e.g. National Institute of Technology"
                  className={`auth-input ${eduFormErrors.institution ? "input-error" : ""}`}
                />
                {eduFormErrors.institution && (
                  <span className="field-error">⚠️ {eduFormErrors.institution}</span>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="edu-degree">
                    Degree / Qualification <span className="required-star">*</span>
                  </label>
                  <input
                    id="edu-degree"
                    type="text"
                    required
                    value={eduForm.degree}
                    onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })}
                    placeholder="e.g. Bachelor of Technology"
                    className={`auth-input ${eduFormErrors.degree ? "input-error" : ""}`}
                  />
                  {eduFormErrors.degree && (
                    <span className="field-error">⚠️ {eduFormErrors.degree}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="edu-branch">Branch / Specialization</label>
                  <input
                    id="edu-branch"
                    type="text"
                    value={eduForm.branch}
                    onChange={(e) => setEduForm({ ...eduForm, branch: e.target.value })}
                    placeholder="e.g. Computer Science"
                    className="auth-input"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="edu-startYear">Start Year</label>
                  <input
                    id="edu-startYear"
                    type="text"
                    value={eduForm.startYear}
                    onChange={(e) => setEduForm({ ...eduForm, startYear: e.target.value })}
                    placeholder="e.g. 2022"
                    className={`auth-input ${eduFormErrors.startYear ? "input-error" : ""}`}
                  />
                  {eduFormErrors.startYear && (
                    <span className="field-error">⚠️ {eduFormErrors.startYear}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="edu-gradYear">Graduation Year</label>
                  <input
                    id="edu-gradYear"
                    type="text"
                    value={eduForm.graduationYear}
                    onChange={(e) => setEduForm({ ...eduForm, graduationYear: e.target.value })}
                    placeholder="e.g. 2026"
                    className={`auth-input ${eduFormErrors.graduationYear ? "input-error" : ""}`}
                  />
                  {eduFormErrors.graduationYear && (
                    <span className="field-error">⚠️ {eduFormErrors.graduationYear}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="edu-score">CGPA / Percentage</label>
                <input
                  id="edu-score"
                  type="text"
                  value={eduForm.score}
                  onChange={(e) => setEduForm({ ...eduForm, score: e.target.value })}
                  placeholder="e.g. 8.5/10 or 85%"
                  className={`auth-input ${eduFormErrors.score ? "input-error" : ""}`}
                />
                {eduFormErrors.score && (
                  <span className="field-error">⚠️ {eduFormErrors.score}</span>
                )}
                <span className="field-hint">e.g. 8.5/10, 3.8/4, or 85%</span>
              </div>

              <div className="form-group">
                <label htmlFor="edu-coursework">Relevant Coursework</label>
                <input
                  id="edu-coursework"
                  type="text"
                  value={eduForm.relevantCoursework}
                  onChange={(e) => setEduForm({ ...eduForm, relevantCoursework: e.target.value })}
                  placeholder="e.g. Data Structures, Operating Systems, Database Systems"
                  className="auth-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="edu-achievements">Academic Achievements</label>
                <textarea
                  id="edu-achievements"
                  rows={2}
                  value={eduForm.academicAchievements}
                  onChange={(e) => setEduForm({ ...eduForm, academicAchievements: e.target.value })}
                  placeholder="e.g. Dean's List, Department Rank #3"
                  className="auth-input"
                  style={{ height: "auto", padding: "10px" }}
                />
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                <button
                  type="button"
                  className="secondary-btn"
                  style={{ flex: 1, margin: 0 }}
                  onClick={() => setEduModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-btn" style={{ flex: 1, margin: 0 }}>
                  {editEduId ? "Update Entry" : "Save Entry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROJECT MODAL */}
      {projModal && (
        <div className="auth-overlay" onClick={() => setProjModal(false)}>
          <div
            className="auth-modal"
            style={{ maxWidth: "620px", maxHeight: "88vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="proj-modal-title"
          >
            <button
              type="button"
              className="auth-close-btn"
              onClick={() => setProjModal(false)}
              aria-label="Close modal"
            >
              ✕
            </button>
            <div className="auth-header">
              <h3 id="proj-modal-title">{editProjId ? "Edit Project" : "Add Project"}</h3>
              <p>Project details, technologies, and achievements.</p>
            </div>
            <form onSubmit={handleSaveProj} className="auth-form">
              <div className="form-group">
                <label htmlFor="proj-title">
                  Project Title <span className="required-star">*</span>
                </label>
                <input
                  id="proj-title"
                  type="text"
                  required
                  value={projForm.title}
                  onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
                  placeholder="e.g. E-Commerce Microservices Platform"
                  className={`auth-input ${projFormErrors.title ? "input-error" : ""}`}
                />
                {projFormErrors.title && (
                  <span className="field-error">⚠️ {projFormErrors.title}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="proj-desc">
                  Project Description <span className="required-star">*</span>
                </label>
                <textarea
                  id="proj-desc"
                  rows={3}
                  required
                  value={projForm.description}
                  onChange={(e) => setProjForm({ ...projForm, description: e.target.value })}
                  placeholder="What was built, why was it built, and what problem did it solve?"
                  className={`auth-input ${projFormErrors.description ? "input-error" : ""}`}
                  style={{ height: "auto", padding: "10px" }}
                />
                {projFormErrors.description && (
                  <span className="field-error">⚠️ {projFormErrors.description}</span>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="proj-tech">Technologies Used</label>
                  <input
                    id="proj-tech"
                    type="text"
                    value={projForm.technologies}
                    onChange={(e) => setProjForm({ ...projForm, technologies: e.target.value })}
                    placeholder="e.g. React, Node.js, MongoDB, Docker"
                    className="auth-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="proj-role">Your Role</label>
                  <input
                    id="proj-role"
                    type="text"
                    value={projForm.role}
                    onChange={(e) => setProjForm({ ...projForm, role: e.target.value })}
                    placeholder="e.g. Full Stack Developer"
                    className="auth-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="proj-outcomes">Measurable Outcomes / Metrics</label>
                <textarea
                  id="proj-outcomes"
                  rows={2}
                  value={projForm.measurableOutcomes}
                  onChange={(e) => setProjForm({ ...projForm, measurableOutcomes: e.target.value })}
                  placeholder="e.g. Reduced page load time by 30%, handled 500+ daily requests."
                  className="auth-input"
                  style={{ height: "auto", padding: "10px" }}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="proj-gh">GitHub Repository URL</label>
                  <input
                    id="proj-gh"
                    type="url"
                    value={projForm.githubUrl}
                    onChange={(e) => setProjForm({ ...projForm, githubUrl: e.target.value })}
                    placeholder="https://github.com/user/project"
                    className={`auth-input ${projFormErrors.githubUrl ? "input-error" : ""}`}
                  />
                  {projFormErrors.githubUrl && (
                    <span className="field-error">⚠️ {projFormErrors.githubUrl}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="proj-live">Live Demo URL</label>
                  <input
                    id="proj-live"
                    type="url"
                    value={projForm.liveUrl}
                    onChange={(e) => setProjForm({ ...projForm, liveUrl: e.target.value })}
                    placeholder="https://project-demo.com"
                    className={`auth-input ${projFormErrors.liveUrl ? "input-error" : ""}`}
                  />
                  {projFormErrors.liveUrl && (
                    <span className="field-error">⚠️ {projFormErrors.liveUrl}</span>
                  )}
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                <button
                  type="button"
                  className="secondary-btn"
                  style={{ flex: 1, margin: 0 }}
                  onClick={() => setProjModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-btn" style={{ flex: 1, margin: 0 }}>
                  {editProjId ? "Update Project" : "Save Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EXPERIENCE MODAL */}
      {expModal && (
        <div className="auth-overlay" onClick={() => setExpModal(false)}>
          <div
            className="auth-modal"
            style={{ maxWidth: "600px", maxHeight: "88vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="exp-modal-title"
          >
            <button
              type="button"
              className="auth-close-btn"
              onClick={() => setExpModal(false)}
              aria-label="Close modal"
            >
              ✕
            </button>
            <div className="auth-header">
              <h3 id="exp-modal-title">
                {editExpId ? "Edit Work Experience" : "Add Work Experience / Internship"}
              </h3>
              <p>Roles, employment duration, and accomplishments.</p>
            </div>
            <form onSubmit={handleSaveExp} className="auth-form">
              <div className="form-group">
                <label htmlFor="exp-org">
                  Organization / Company <span className="required-star">*</span>
                </label>
                <input
                  id="exp-org"
                  type="text"
                  required
                  value={expForm.organization}
                  onChange={(e) => setExpForm({ ...expForm, organization: e.target.value })}
                  placeholder="e.g. Infosys, Start-up Inc."
                  className={`auth-input ${expFormErrors.organization ? "input-error" : ""}`}
                />
                {expFormErrors.organization && (
                  <span className="field-error">⚠️ {expFormErrors.organization}</span>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="exp-title">
                    Job Title <span className="required-star">*</span>
                  </label>
                  <input
                    id="exp-title"
                    type="text"
                    required
                    value={expForm.title}
                    onChange={(e) => setExpForm({ ...expForm, title: e.target.value })}
                    placeholder="e.g. Software Engineer Intern"
                    className={`auth-input ${expFormErrors.title ? "input-error" : ""}`}
                  />
                  {expFormErrors.title && (
                    <span className="field-error">⚠️ {expFormErrors.title}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="exp-type">Employment Type</label>
                  <select
                    id="exp-type"
                    value={expForm.employmentType}
                    onChange={(e) => setExpForm({ ...expForm, employmentType: e.target.value })}
                    className="auth-input"
                  >
                    <option value="Internship">Internship</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Freelance">Freelance</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="exp-start">Start Date</label>
                  <input
                    id="exp-start"
                    type="text"
                    value={expForm.startDate}
                    onChange={(e) => setExpForm({ ...expForm, startDate: e.target.value })}
                    placeholder="e.g. Jun 2025"
                    className="auth-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="exp-end">End Date</label>
                  <input
                    id="exp-end"
                    type="text"
                    value={expForm.endDate}
                    onChange={(e) => setExpForm({ ...expForm, endDate: e.target.value })}
                    placeholder="e.g. Aug 2025 or Present"
                    className={`auth-input ${expFormErrors.endDate ? "input-error" : ""}`}
                  />
                  {expFormErrors.endDate && (
                    <span className="field-error">⚠️ {expFormErrors.endDate}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="exp-resp">Key Responsibilities</label>
                <textarea
                  id="exp-resp"
                  rows={3}
                  value={expForm.responsibilities}
                  onChange={(e) => setExpForm({ ...expForm, responsibilities: e.target.value })}
                  placeholder="Key contributions and tasks performed..."
                  className="auth-input"
                  style={{ height: "auto", padding: "10px" }}
                />
              </div>

              <div className="form-group">
                <label htmlFor="exp-ach">Measurable Accomplishments</label>
                <textarea
                  id="exp-ach"
                  rows={2}
                  value={expForm.achievements}
                  onChange={(e) => setExpForm({ ...expForm, achievements: e.target.value })}
                  placeholder="e.g. Automated test suite reducing regression time by 4 hours..."
                  className="auth-input"
                  style={{ height: "auto", padding: "10px" }}
                />
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                <button
                  type="button"
                  className="secondary-btn"
                  style={{ flex: 1, margin: 0 }}
                  onClick={() => setExpModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-btn" style={{ flex: 1, margin: 0 }}>
                  {editExpId ? "Update Experience" : "Save Experience"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CERTIFICATION MODAL */}
      {certModal && (
        <div className="auth-overlay" onClick={() => setCertModal(false)}>
          <div
            className="auth-modal"
            style={{ maxWidth: "580px" }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
          >
            <button
              type="button"
              className="auth-close-btn"
              onClick={() => setCertModal(false)}
              aria-label="Close modal"
            >
              ✕
            </button>
            <div className="auth-header">
              <h3 id="cert-modal-title">{editCertId ? "Edit Certification" : "Add Certification"}</h3>
              <p>Credential details and verification links.</p>
            </div>
            <form onSubmit={handleSaveCert} className="auth-form">
              <div className="form-group">
                <label htmlFor="cert-name">
                  Certification Name <span className="required-star">*</span>
                </label>
                <input
                  id="cert-name"
                  type="text"
                  required
                  value={certForm.name}
                  onChange={(e) => setCertForm({ ...certForm, name: e.target.value })}
                  placeholder="e.g. AWS Certified Cloud Practitioner"
                  className={`auth-input ${certFormErrors.name ? "input-error" : ""}`}
                />
                {certFormErrors.name && (
                  <span className="field-error">⚠️ {certFormErrors.name}</span>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="cert-issuer">
                    Issuing Organization <span className="required-star">*</span>
                  </label>
                  <input
                    id="cert-issuer"
                    type="text"
                    required
                    value={certForm.issuer}
                    onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
                    placeholder="e.g. Amazon Web Services"
                    className={`auth-input ${certFormErrors.issuer ? "input-error" : ""}`}
                  />
                  {certFormErrors.issuer && (
                    <span className="field-error">⚠️ {certFormErrors.issuer}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="cert-date">Issue Date / Year</label>
                  <input
                    id="cert-date"
                    type="text"
                    value={certForm.issueDate}
                    onChange={(e) => setCertForm({ ...certForm, issueDate: e.target.value })}
                    placeholder="e.g. Dec 2025"
                    className="auth-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="cert-id">Credential ID</label>
                <input
                  id="cert-id"
                  type="text"
                  value={certForm.credentialId}
                  onChange={(e) => setCertForm({ ...certForm, credentialId: e.target.value })}
                  placeholder="e.g. AWS-12345678"
                  className="auth-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="cert-url">Credential URL</label>
                <input
                  id="cert-url"
                  type="url"
                  value={certForm.credentialUrl}
                  onChange={(e) => setCertForm({ ...certForm, credentialUrl: e.target.value })}
                  placeholder="https://www.credly.com/badges/..."
                  className={`auth-input ${certFormErrors.credentialUrl ? "input-error" : ""}`}
                />
                {certFormErrors.credentialUrl && (
                  <span className="field-error">⚠️ {certFormErrors.credentialUrl}</span>
                )}
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                <button
                  type="button"
                  className="secondary-btn"
                  style={{ flex: 1, margin: 0 }}
                  onClick={() => setCertModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-btn" style={{ flex: 1, margin: 0 }}>
                  {editCertId ? "Update Certification" : "Save Certification"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ACHIEVEMENT MODAL */}
      {achModal && (
        <div className="auth-overlay" onClick={() => setAchModal(false)}>
          <div
            className="auth-modal"
            style={{ maxWidth: "580px" }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ach-modal-title"
          >
            <button
              type="button"
              className="auth-close-btn"
              onClick={() => setAchModal(false)}
              aria-label="Close modal"
            >
              ✕
            </button>
            <div className="auth-header">
              <h3 id="ach-modal-title">{editAchId ? "Edit Achievement" : "Add Achievement"}</h3>
              <p>Honors, competition results, and extracurricular recognitions.</p>
            </div>
            <form onSubmit={handleSaveAch} className="auth-form">
              <div className="form-group">
                <label htmlFor="ach-title">
                  Achievement Title <span className="required-star">*</span>
                </label>
                <input
                  id="ach-title"
                  type="text"
                  required
                  value={achForm.title}
                  onChange={(e) => setAchForm({ ...achForm, title: e.target.value })}
                  placeholder="e.g. 1st Place - Smart India Hackathon"
                  className={`auth-input ${achFormErrors.title ? "input-error" : ""}`}
                />
                {achFormErrors.title && (
                  <span className="field-error">⚠️ {achFormErrors.title}</span>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="ach-cat">Category</label>
                  <select
                    id="ach-cat"
                    value={achForm.category}
                    onChange={(e) => setAchForm({ ...achForm, category: e.target.value })}
                    className="auth-input"
                  >
                    <option value="Award">Award / Honor</option>
                    <option value="Hackathon">Hackathon</option>
                    <option value="Coding Achievement">Coding Competition</option>
                    <option value="Leadership">Leadership Role</option>
                    <option value="Volunteering">Volunteering</option>
                    <option value="Extracurricular">Extracurricular</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="ach-year">Year</label>
                  <input
                    id="ach-year"
                    type="text"
                    value={achForm.year}
                    onChange={(e) => setAchForm({ ...achForm, year: e.target.value })}
                    placeholder="e.g. 2025"
                    className={`auth-input ${achFormErrors.year ? "input-error" : ""}`}
                  />
                  {achFormErrors.year && (
                    <span className="field-error">⚠️ {achFormErrors.year}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="ach-desc">Description</label>
                <textarea
                  id="ach-desc"
                  rows={3}
                  value={achForm.description}
                  onChange={(e) => setAchForm({ ...achForm, description: e.target.value })}
                  placeholder="Details of the honor, rank achieved, or team size..."
                  className="auth-input"
                  style={{ height: "auto", padding: "10px" }}
                />
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                <button
                  type="button"
                  className="secondary-btn"
                  style={{ flex: 1, margin: 0 }}
                  onClick={() => setAchModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-btn" style={{ flex: 1, margin: 0 }}>
                  {editAchId ? "Update Achievement" : "Save Achievement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfileView;
