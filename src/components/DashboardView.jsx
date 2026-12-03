import { ROLE_DATA } from "../data/rolesData";

function DashboardView({
  profile,
  skills,
  completedTasks,
  customTasks,
  readinessScore,
  skillScore,
  taskScore,
  totalRoleSkills,
  totalRoleTasks,
  setActiveTab,
}) {
  const hasRole = Boolean(profile.targetRole && ROLE_DATA[profile.targetRole]);
  const currentRoleInfo = hasRole ? ROLE_DATA[profile.targetRole] : null;

  // Derive upcoming tasks strictly from the student's selected target role
  const upcomingTasks = currentRoleInfo
    ? currentRoleInfo.roadmap
        .flatMap((phase) => phase.tasks)
        .filter((task) => !completedTasks.includes(task.id))
        .slice(0, 4)
    : [];

  // Identify missing skills to recommend
  const requiredSkills = currentRoleInfo ? currentRoleInfo.requiredSkills : [];
  const missingSkills = requiredSkills.filter(
    (req) => !skills.some((s) => s.name.toLowerCase() === req.toLowerCase())
  );
  const recommendedSkill = missingSkills.length > 0 ? missingSkills[0] : null;

  // Task counts
  const totalTasks = totalRoleTasks + (customTasks ? customTasks.length : 0);
  const completedRoleTasksCount = currentRoleInfo
    ? currentRoleInfo.roadmap
        .flatMap((p) => p.tasks)
        .filter((t) => completedTasks.includes(t.id)).length
    : 0;
  const completedCustomCount = customTasks ? customTasks.filter((t) => t.completed).length : 0;
  const totalCompletedTasks = completedRoleTasksCount + completedCustomCount;
  const remainingTasks = Math.max(0, totalTasks - totalCompletedTasks);

  // Transparent status interpretation based strictly on actual scores
  const readinessStatus = !hasRole
    ? "Role Not Selected"
    : readinessScore >= 75
    ? "Placement Ready"
    : readinessScore >= 40
    ? "Steady Progress"
    : "Early Stage / Action Needed";

  return (
    <>
      {/* HERO BANNER */}
      <section className="welcome">
        <div>
          <div className="eyebrow">CAREER & PLACEMENT PLATFORM</div>
          <h1>
            Empowering Your <span>Placement Journey</span>
          </h1>
          <p>
            Welcome{profile.name ? `, ${profile.name}` : ""}.
            {hasRole ? (
              <>
                {" "}
                Currently preparing for <strong>{profile.targetRole}</strong>. Track your technical competencies,
                identify curriculum gaps, and follow milestone tasks to prepare for recruitment drives.
              </>
            ) : (
              <>
                {" "}
                Your target career role has not been selected yet. Open your <strong>Student Profile</strong> to set
                your target role and generate your custom skill analysis and milestone roadmaps.
              </>
            )}
          </p>
          <button
            type="button"
            className="primary-btn"
            onClick={() => setActiveTab(hasRole ? "Skill Analysis" : "Student Profile")}
          >
            {hasRole ? "Review Skill Gaps" : "Complete Student Profile"} <span>→</span>
          </button>
        </div>

        <div className="hero-art">
          <div className="orbit"></div>
          <div className="orbit orbit-two"></div>
          <div className="ai-core">CP</div>
          <div className="floating-card card-one">⚡ Gap Analysis</div>
          <div className="floating-card card-two">🎯 Role Alignment</div>
        </div>
      </section>

      {/* METRICS HEADING */}
      <div className="section-heading">
        <div>
          <h2>Placement Preparation Overview</h2>
          <p>Quantitative assessment calculated strictly from your saved profile, verified skills, and roadmap progress</p>
        </div>
        <div className="date-label">
          {profile.college ? profile.college : profile.graduationYear ? `Class of ${profile.graduationYear}` : "Profile Setup"}
        </div>
      </div>

      {/* 4 STATS CARDS */}
      <div className="stats-grid">
        <button
          type="button"
          className="stat-card"
          onClick={() => setActiveTab("Student Profile")}
        >
          <div className="stat-top">
            <div className="stat-icon">🎯</div>
            <span className="small-arrow">→</span>
          </div>
          <p>Target Career Role</p>
          <h3>{profile.targetRole || "Not Selected"}</h3>
          <div className="stat-detail">
            {profile.degree || "Degree not set"} {profile.branch ? `• ${profile.branch}` : ""}
          </div>
        </button>

        <button
          type="button"
          className="stat-card"
          onClick={() => setActiveTab("Skill Analysis")}
        >
          <div className="stat-top">
            <div className="stat-icon">⚡</div>
            <span className="small-arrow">→</span>
          </div>
          <p>Verified Skills</p>
          <h3>
            {hasRole ? `${skills.filter((s) => currentRoleInfo.requiredSkills.includes(s.name)).length} / ${totalRoleSkills} Skills` : `${skills.length} Selected`}
          </h3>
          <div className="stat-detail">
            {hasRole ? `Skill Contribution: ${skillScore}/60 pts` : "Select a role in Profile"}
          </div>
        </button>

        <button
          type="button"
          className="stat-card"
          onClick={() => setActiveTab("Career Roadmap")}
        >
          <div className="stat-top">
            <div className="stat-icon">🗺️</div>
            <span className="small-arrow">→</span>
          </div>
          <p>Roadmap Milestones</p>
          <h3>
            {totalCompletedTasks} / {totalTasks} Tasks
          </h3>
          <div className="stat-detail">
            {remainingTasks} tasks remaining • {taskScore}/40 pts
          </div>
        </button>

        <button
          type="button"
          className="stat-card"
          onClick={() => setActiveTab("Career Roadmap")}
        >
          <div className="stat-top">
            <div className="stat-icon">📈</div>
            <span className="small-arrow">→</span>
          </div>
          <p>Career Readiness Estimate</p>
          <h3>{readinessScore}% Score</h3>
          <div className="stat-detail">Status: {readinessStatus}</div>
        </button>
      </div>

      {/* CAREER READINESS RING PANEL */}
      <div className="readiness-panel">
        <div className="readiness-copy">
          <div className="eyebrow">TRANSPARENT SELF-ASSESSMENT FORMULA</div>
          <h2>Placement Readiness Estimate: {readinessScore}%</h2>
          <p>
            {hasRole ? (
              <>
                Calculated strictly from your self-reported data: <strong>Proficiency-Weighted Skills ({skillScore}/60 pts)</strong> for{" "}
                {profile.targetRole}, combined with <strong>Roadmap Completion ({taskScore}/40 pts)</strong>.
                <span style={{ display: "block", marginTop: "6px", fontSize: "11px", color: "#666" }}>
                  * This score is an automated preparation estimate to guide your study routine, not an official employment guarantee.
                </span>
              </>
            ) : (
              <>
                Please select your <strong>Target Job Role</strong> in the Student Profile tab to calculate your
                skill alignment and roadmap readiness score.
              </>
            )}
          </p>
          <span className="score-label">{readinessStatus}</span>
          <div className="score-legend">
            <span>• Skills Contribution: {skillScore}/60</span>
            <span>• Tasks Contribution: {taskScore}/40</span>
          </div>
        </div>

        <div className="score-ring" style={{ "--score": `${readinessScore}%` }}>
          <div className="score-ring-inner">
            <strong>{readinessScore}%</strong>
            <span>Readiness</span>
          </div>
        </div>

        <button
          type="button"
          className="readiness-action"
          onClick={() => setActiveTab(hasRole ? "Career Roadmap" : "Student Profile")}
        >
          {hasRole ? "View Roadmap →" : "Set Target Role →"}
        </button>
      </div>

      {/* LOWER PANELS */}
      <div className="bottom-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Next Preparation Tasks</h3>
              <p>Action items recommended based on your roadmap</p>
            </div>
            <div className="sparkle">✦</div>
          </div>

          {!hasRole ? (
            <div className="task">
              <div className="task-number">!</div>
              <div>
                <strong>No Target Role Selected</strong>
                <p>Choose your target role in the Student Profile tab to load preparation tasks.</p>
              </div>
            </div>
          ) : upcomingTasks.length > 0 ? (
            upcomingTasks.map((task, idx) => (
              <div
                key={task.id}
                className="task"
                style={{ cursor: "pointer" }}
                onClick={() => setActiveTab("Career Roadmap")}
              >
                <div className="task-number">{idx + 1}</div>
                <div>
                  <strong>{task.title}</strong>
                  <p>{task.description}</p>
                </div>
                <div className="task-arrow">→</div>
              </div>
            ))
          ) : (
            <div className="task">
              <div className="task-number">✓</div>
              <div>
                <strong>All Current Milestone Tasks Completed!</strong>
                <p>You have completed all foundational tasks for {profile.targetRole}.</p>
              </div>
            </div>
          )}
        </div>

        <div className="panel agent-panel">
          <div className="agent-symbol">✦</div>
          <div className="eyebrow">RECOMMENDED ACTION</div>
          <h3>
            {hasRole ? (recommendedSkill ? `Study ${recommendedSkill}` : "Bridge Core Topics") : "Complete Profile Setup"}
          </h3>
          <p>
            {hasRole ? (
              recommendedSkill ? (
                <>
                  Based on industry requirements for <strong>{profile.targetRole}</strong>, strengthening your competency in{" "}
                  <strong>{recommendedSkill}</strong> will bridge an important gap before placement interviews.
                </>
              ) : (
                <>
                  You have matched all core requirements for <strong>{profile.targetRole}</strong>. Next, practice mock questions
                  in the Question Bank to build interview confidence.
                </>
              )
            ) : (
              <>
                Enter your genuine degree, college, and target role in the Student Profile tab so the system can generate
                accurate skill benchmarks.
              </>
            )}
          </p>
          <button
            type="button"
            className="secondary-btn"
            onClick={() => setActiveTab(hasRole ? (recommendedSkill ? "Skill Analysis" : "Interview Prep") : "Student Profile")}
          >
            {hasRole ? (recommendedSkill ? "View Skill Analysis" : "Practice Questions") : "Update Profile"}
          </button>
          <div className="agent-decoration">CP</div>
        </div>
      </div>

      <footer>
        <span>CareerPilot Platform</span>
        <span>Intelligent Career Guidance & Placement Engine</span>
      </footer>
    </>
  );
}

export default DashboardView;
