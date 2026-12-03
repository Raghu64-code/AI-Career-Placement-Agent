import { useState } from "react";
import { ALL_SKILLS, ROLE_DATA, SKILL_CATEGORIES } from "../data/rolesData";

function SkillAnalysisView({ profile, skills, onAddSkill, onRemoveSkill, onUpdateProficiency, setActiveTab }) {
  const currentRole = profile.targetRole || "";
  const hasRole = Boolean(currentRole && ROLE_DATA[currentRole]);
  const roleInfo = hasRole ? ROLE_DATA[currentRole] : null;
  const requiredSkills = roleInfo ? roleInfo.requiredSkills : [];

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [customSkillName, setCustomSkillName] = useState("");
  const [customSkillCategory, setCustomSkillCategory] = useState("Developer Tools");
  const [customSkillProficiency, setCustomSkillProficiency] = useState("Intermediate");

  // Helper to find a skill in the student's saved skills list
  const getSavedSkill = (skillName) => {
    return skills.find((s) => s.name.toLowerCase() === skillName.toLowerCase());
  };

  // Calculate matched skills and gaps
  const matchedSkills = skills.filter((s) =>
    requiredSkills.some((req) => req.toLowerCase() === s.name.toLowerCase())
  );
  const missingSkills = requiredSkills.filter(
    (req) => !skills.some((s) => s.name.toLowerCase() === req.toLowerCase())
  );

  // Transparent scoring: Weighted by proficiency
  // Advanced = 1.0, Intermediate = 0.75, Beginner = 0.50
  const proficiencyWeights = { Advanced: 1.0, Intermediate: 0.75, Beginner: 0.5 };
  let weightedPoints = 0;
  matchedSkills.forEach((s) => {
    const weight = proficiencyWeights[s.proficiency] || 0.75;
    weightedPoints += weight;
  });

  const matchPercentage =
    requiredSkills.length > 0 ? Math.round((weightedPoints / requiredSkills.length) * 100) : 0;

  // Add custom skill
  const handleAddCustom = (e) => {
    e.preventDefault();
    if (!customSkillName.trim()) return;
    if (skills.some((s) => s.name.toLowerCase() === customSkillName.trim().toLowerCase())) {
      alert("This skill is already in your profile.");
      return;
    }
    onAddSkill({
      name: customSkillName.trim(),
      category: customSkillCategory,
      proficiency: customSkillProficiency,
    });
    setCustomSkillName("");
  };

  // Filter skills to display in the selector grid
  const displayedAllSkills =
    selectedCategory === "All"
      ? ALL_SKILLS
      : ALL_SKILLS.filter((s) => s.category === selectedCategory);

  return (
    <div className="feature-page">
      <div className="eyebrow">COMPETENCY & SKILL BENCHMARKING</div>
      <h1>Technical Skill Assessment</h1>
      <p className="feature-intro">
        Track your technical competencies against industry requirements for your target role.
        Assign self-assessed proficiency levels (Beginner, Intermediate, Advanced) and identify curriculum gaps.
      </p>

      {/* SINGLE SOURCE OF TRUTH ROLE DISPLAY */}
      <div className="target-role-box">
        <label>Selected Target Role (from Student Profile):</label>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "11px 14px",
            background: "#fffef9",
            border: "1px solid #d6d9ca",
            borderRadius: "5px",
            gap: "10px",
          }}
        >
          <strong style={{ fontSize: "14px", color: currentRole ? "#354fda" : "#747e70" }}>
            {currentRole || "No Target Role Selected in Profile"}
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

      {!hasRole ? (
        <div className="panel" style={{ padding: "30px", textAlign: "center", margin: "20px 0" }}>
          <div style={{ fontSize: "28px", marginBottom: "10px" }}>🎯</div>
          <h3 style={{ margin: "0 0 8px" }}>Please Select a Target Role in Profile</h3>
          <p style={{ color: "#666", fontSize: "12px", maxWidth: "450px", margin: "0 auto 15px" }}>
            To calculate your role alignment match and analyze specific gaps, choose your target role in the Student Profile.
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
          {/* SUMMARY CARDS */}
          <div className="analysis-summary">
            <div>
              <span>ROLE ALIGNMENT SCORE (PROFICIENCY-WEIGHTED)</span>
              <strong>{matchPercentage}%</strong>
              <small style={{ color: "#747e70" }}>
                {matchedSkills.length} of {requiredSkills.length} competencies met • {weightedPoints.toFixed(1)} weighted points
              </small>
            </div>
            <div>
              <span>IDENTIFIED COMPETENCY GAPS</span>
              <strong style={{ color: missingSkills.length === 0 ? "#477b22" : "#354fda" }}>
                {missingSkills.length === 0 ? "0 Gaps • 100% Core Matched" : `${missingSkills.length} Required Skills Missing`}
              </strong>
              <small style={{ color: "#747e70" }}>Priority areas to study for your placement screening</small>
            </div>
          </div>

          {/* GROWTH MAP VISUAL */}
          <div className="growth-map">
            {/* NODE 1: CURRENT VERIFIED SKILLS */}
            <div className="growth-node">
              <div className="growth-step">STEP 1 • CURRENT STATUS</div>
              <h3>Active Skills ({matchedSkills.length})</h3>
              <p>Self-reported competencies matching {currentRole}:</p>
              <div className="chip-list">
                {matchedSkills.length > 0 ? (
                  matchedSkills.map((s) => (
                    <span key={s.name} className="skill-chip">
                      ✓ {s.name} <small style={{ opacity: 0.8 }}>({s.proficiency})</small>
                    </span>
                  ))
                ) : (
                  <span className="muted-text">No matching skills added yet. Select skills below.</span>
                )}
              </div>
            </div>

            {/* CONNECTOR 1 */}
            <div className="growth-connector">
              <span>→</span>
              <small>GAP</small>
            </div>

            {/* NODE 2: IDENTIFIED GAPS */}
            <div className="growth-node gap-node">
              <div className="growth-step">STEP 2 • TARGET GAPS</div>
              <h3>Missing Requirements ({missingSkills.length})</h3>
              <p>Skills required by industry benchmarks for {currentRole}:</p>
              <div className="chip-list">
                {missingSkills.length > 0 ? (
                  missingSkills.map((gap) => (
                    <span key={gap} className="gap-chip">
                      ! {gap}
                    </span>
                  ))
                ) : (
                  <span style={{ color: "#306e1e", fontSize: "11px", fontWeight: "700" }}>
                    ✓ Excellent! You cover all baseline requirements.
                  </span>
                )}
              </div>
              {missingSkills.length > 0 && (
                <button
                  type="button"
                  className="text-action"
                  onClick={() => setActiveTab("Career Roadmap")}
                >
                  Open Learning Roadmap →
                </button>
              )}
            </div>

            {/* CONNECTOR 2 */}
            <div className="growth-connector">
              <span>→</span>
              <small>GOAL</small>
            </div>

            {/* NODE 3: TARGET GOAL */}
            <div className="growth-node target-node">
              <div className="goal-mark">★</div>
              <div className="growth-step">STEP 3 • PLACEMENT GOAL</div>
              <h3>{currentRole}</h3>
              <p>{roleInfo.description}</p>
              <button
                type="button"
                className="text-action"
                onClick={() => setActiveTab("Interview Prep")}
              >
                Review Interview Questions →
              </button>
            </div>
          </div>
        </>
      )}

      {/* MANAGE ACTIVE SKILLS LIST */}
      <div className="panel" style={{ margin: "25px 0" }}>
        <div className="panel-heading">
          <div>
            <h3>Your Selected Skills ({skills.length})</h3>
            <p>Self-reported proficiency levels. Adjust levels or remove skills as you progress.</p>
          </div>
        </div>

        {skills.length === 0 ? (
          <p style={{ color: "#747e70", fontSize: "12px", margin: 0 }}>
            No skills added yet. Choose from the catalog below or add a custom skill.
          </p>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "10px" }}>
            {skills.map((s) => {
              const isRequired = requiredSkills.some((req) => req.toLowerCase() === s.name.toLowerCase());
              return (
                <div
                  key={s.name}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px 12px",
                    background: isRequired ? "#edf4ff" : "#f7f7f0",
                    border: `1px solid ${isRequired ? "#c8d9f7" : "#dedfd4"}`,
                    borderRadius: "6px",
                  }}
                >
                  <div>
                    <strong style={{ fontSize: "12px", display: "block" }}>
                      {s.name} {isRequired && <span style={{ color: "#354fda", fontSize: "10px" }}>★ Required</span>}
                    </strong>
                    <span style={{ fontSize: "10px", color: "#666" }}>{s.category}</span>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <select
                      value={s.proficiency || "Intermediate"}
                      onChange={(e) => onUpdateProficiency(s.name, e.target.value)}
                      style={{
                        padding: "3px 6px",
                        fontSize: "10px",
                        borderRadius: "4px",
                        border: "1px solid #cfd2c4",
                        background: "#fff",
                      }}
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => onRemoveSkill(s.name)}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#c0392b",
                        fontSize: "14px",
                        cursor: "pointer",
                      }}
                      title="Remove skill"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ADD CUSTOM SKILL FORM */}
      <div className="panel" style={{ margin: "20px 0" }}>
        <h4 style={{ margin: "0 0 10px", fontSize: "14px" }}>Add Custom or Emerging Technical Skill</h4>
        <form onSubmit={handleAddCustom} style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
          <input
            type="text"
            placeholder="e.g. GraphQL, Kubernetes, Rust"
            value={customSkillName}
            onChange={(e) => setCustomSkillName(e.target.value)}
            style={{
              flex: "1 1 200px",
              padding: "10px 12px",
              borderRadius: "5px",
              border: "1px solid #d8dccd",
              fontSize: "12px",
            }}
          />
          <select
            value={customSkillCategory}
            onChange={(e) => setCustomSkillCategory(e.target.value)}
            style={{
              padding: "10px 12px",
              borderRadius: "5px",
              border: "1px solid #d8dccd",
              fontSize: "12px",
            }}
          >
            {SKILL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
            <option value="Other">Other</option>
          </select>
          <select
            value={customSkillProficiency}
            onChange={(e) => setCustomSkillProficiency(e.target.value)}
            style={{
              padding: "10px 12px",
              borderRadius: "5px",
              border: "1px solid #d8dccd",
              fontSize: "12px",
            }}
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
          <button type="submit" className="secondary-btn" style={{ marginTop: 0 }}>
            + Add Custom Skill
          </button>
        </form>
      </div>

      {/* CATALOG BROWSER & FILTER */}
      <div className="section-heading" style={{ marginTop: "35px" }}>
        <div>
          <h2>Skill Catalog Browser</h2>
          <p>Click any skill from the catalog to add or remove it from your personal profile</p>
        </div>
      </div>

      {/* CATEGORY FILTER BUTTONS */}
      <div style={{ display: "flex", gap: "7px", flexWrap: "wrap", margin: "14px 0 20px" }}>
        <button
          type="button"
          onClick={() => setSelectedCategory("All")}
          style={{
            padding: "6px 12px",
            borderRadius: "15px",
            fontSize: "11px",
            border: "1px solid",
            borderColor: selectedCategory === "All" ? "#354fda" : "#d8dccd",
            background: selectedCategory === "All" ? "#354fda" : "#fff",
            color: selectedCategory === "All" ? "#fff" : "#333",
            cursor: "pointer",
            fontWeight: selectedCategory === "All" ? "700" : "500",
          }}
        >
          All Categories
        </button>
        {SKILL_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            style={{
              padding: "6px 12px",
              borderRadius: "15px",
              fontSize: "11px",
              border: "1px solid",
              borderColor: selectedCategory === cat ? "#354fda" : "#d8dccd",
              background: selectedCategory === cat ? "#354fda" : "#fff",
              color: selectedCategory === cat ? "#fff" : "#333",
              cursor: "pointer",
              fontWeight: selectedCategory === cat ? "700" : "500",
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="skill-grid">
        {displayedAllSkills.map((item) => {
          const saved = getSavedSkill(item.name);
          const isSelected = Boolean(saved);
          const isRequired = requiredSkills.some((req) => req.toLowerCase() === item.name.toLowerCase());

          return (
            <div
              key={item.name}
              className={`skill-option ${isSelected ? "selected" : ""}`}
              onClick={() => {
                if (isSelected) {
                  onRemoveSkill(item.name);
                } else {
                  onAddSkill({
                    name: item.name,
                    category: item.category,
                    proficiency: "Intermediate",
                  });
                }
              }}
              style={{
                borderColor: isRequired && !isSelected ? "#d9e0c7" : undefined,
                cursor: "pointer",
              }}
            >
              <div className="skill-check">{isSelected ? "✓" : "+"}</div>
              <div>
                <strong>{item.name}</strong>
                {isRequired && (
                  <span
                    style={{
                      display: "inline-block",
                      marginLeft: "6px",
                      fontSize: "9px",
                      padding: "2px 5px",
                      borderRadius: "3px",
                      background: isSelected ? "#354fda" : "#e9edda",
                      color: isSelected ? "white" : "#465d39",
                      fontWeight: "700",
                    }}
                  >
                    Required
                  </span>
                )}
              </div>
              <span style={{ fontSize: "10px", color: "#666" }}>
                {isSelected ? `Level: ${saved.proficiency || "Intermediate"}` : item.category}
              </span>
            </div>
          );
        })}
      </div>

      <p className="honesty-note">
        <strong>Self-Assessment Transparency:</strong> The scores above reflect self-reported skill levels to help you organize
        your placement preparation. Skills should be backed by demonstrable projects or code on your GitHub profile.
      </p>
    </div>
  );
}

export default SkillAnalysisView;
