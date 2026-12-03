import { useState } from "react";
import { ROLE_DATA } from "../data/rolesData";

function RoadmapView({
  profile,
  completedTasks,
  onToggleTask,
  customTasks,
  onAddCustomTask,
  onToggleCustomTask,
  onRemoveCustomTask,
  setActiveTab,
}) {
  const currentRole = profile.targetRole || "";
  const hasRole = Boolean(currentRole && ROLE_DATA[currentRole]);
  const roleInfo = hasRole ? ROLE_DATA[currentRole] : null;
  const roadmapPhases = roleInfo ? roleInfo.roadmap : [];

  const [newCustomTitle, setNewCustomTitle] = useState("");
  const [newCustomSkill, setNewCustomSkill] = useState("");

  // Flatten tasks to calculate overall completion strictly for the selected role
  const allRoleTasks = roadmapPhases.flatMap((p) => p.tasks);
  const totalTasksCount = allRoleTasks.length + customTasks.length;
  const completedRoleTasksCount = allRoleTasks.filter((t) => completedTasks.includes(t.id)).length;
  const completedCustomTasksCount = customTasks.filter((t) => t.completed).length;
  const totalCompletedCount = completedRoleTasksCount + completedCustomTasksCount;

  const progressPercent = totalTasksCount > 0 ? Math.round((totalCompletedCount / totalTasksCount) * 100) : 0;

  const handleAddCustom = (e) => {
    e.preventDefault();
    if (!newCustomTitle.trim()) return;
    onAddCustomTask({
      id: "cust-" + Date.now(),
      title: newCustomTitle.trim(),
      relatedSkill: newCustomSkill.trim() || "General Practice",
      priority: "Medium",
      completed: false,
    });
    setNewCustomTitle("");
    setNewCustomSkill("");
  };

  return (
    <div className="feature-page">
      <div className="eyebrow">MILESTONE-BASED LEARNING PATH</div>
      <h1>Personalized Career Roadmap</h1>
      <p className="feature-intro">
        A structured, sequential preparation roadmap organized for <strong>{currentRole || "your selected role"}</strong>.
        Complete foundational topics, build end-to-end practical projects, and track your milestone tasks.
      </p>

      {/* SINGLE SOURCE OF TRUTH ROLE DISPLAY */}
      <div className="target-role-box">
        <label>Roadmap Target Role (from Student Profile):</label>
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
          <div style={{ fontSize: "28px", marginBottom: "10px" }}>🗺️</div>
          <h3 style={{ margin: "0 0 8px" }}>Please Select a Target Role in Profile</h3>
          <p style={{ color: "#666", fontSize: "12px", maxWidth: "450px", margin: "0 auto 15px" }}>
            To generate your sequential roadmap and milestone preparation tasks, choose your target role in the Student Profile.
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
          {/* OVERALL PROGRESS BAR */}
          <div className="mini-progress" style={{ maxWidth: "700px", margin: "20px 0 35px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "12px" }}>
              <span>Overall Roadmap Completion</span>
              <strong style={{ color: "#354fda" }}>
                {totalCompletedCount} of {totalTasksCount} Tasks ({progressPercent}%)
              </strong>
            </div>
            <div className="progress-track" style={{ height: "10px" }}>
              <div className="progress-fill" style={{ width: `${progressPercent}%` }}></div>
            </div>
          </div>

          {/* 5 ROADMAP PHASES */}
          <div className="roadmap-tasks">
            {roadmapPhases.map((phase, phaseIdx) => {
              const phaseTasksCompleted = phase.tasks.filter((t) => completedTasks.includes(t.id)).length;
              const isPhaseDone = phaseTasksCompleted === phase.tasks.length && phase.tasks.length > 0;

              return (
                <div
                  key={phase.id}
                  className="panel"
                  style={{
                    marginBottom: "20px",
                    borderColor: isPhaseDone ? "#c9de9a" : undefined,
                    background: isPhaseDone ? "#fafdf4" : undefined,
                  }}
                >
                  <div className="panel-heading">
                    <div>
                      <span
                        style={{
                          fontSize: "9px",
                          fontWeight: "700",
                          letterSpacing: "1px",
                          color: isPhaseDone ? "#477b22" : "#354fda",
                        }}
                      >
                        {phase.step} {isPhaseDone && "• PHASE COMPLETED"}
                      </span>
                      <h3 style={{ margin: "5px 0" }}>{phase.title}</h3>
                      <p>{phase.description}</p>
                    </div>
                    <div
                      style={{
                        padding: "6px 12px",
                        borderRadius: "6px",
                        background: isPhaseDone ? "#d9ff70" : "#e9edda",
                        color: "#18251e",
                        fontWeight: "700",
                        fontSize: "11px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {phaseTasksCompleted} / {phase.tasks.length} Done
                    </div>
                  </div>

                  {/* TASKS LIST */}
                  <div>
                    {phase.tasks.map((task, taskIdx) => {
                      const isDone = completedTasks.includes(task.id);
                      return (
                        <div
                          key={task.id}
                          className={`task ${isDone ? "task-done" : ""}`}
                          style={{ display: "flex", alignItems: "flex-start", gap: "12px", padding: "14px 0" }}
                        >
                          <input
                            type="checkbox"
                            checked={isDone}
                            onChange={() => onToggleTask(task.id)}
                            style={{
                              marginTop: "4px",
                              width: "16px",
                              height: "16px",
                              accentColor: "#354fda",
                              cursor: "pointer",
                            }}
                          />
                          <div className="task-number" style={{ alignSelf: "flex-start" }}>
                            {isDone ? "✓" : `${phaseIdx + 1}.${taskIdx + 1}`}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: "flex", alignItems: "baseline", gap: "8px", flexWrap: "wrap" }}>
                              <strong style={{ fontSize: "13px" }}>{task.title}</strong>
                              {task.priority && (
                                <span
                                  style={{
                                    fontSize: "9px",
                                    fontWeight: "700",
                                    padding: "2px 6px",
                                    borderRadius: "3px",
                                    background:
                                      task.priority === "High"
                                        ? "#ffedeb"
                                        : task.priority === "Medium"
                                        ? "#fff4e5"
                                        : "#f0f4f8",
                                    color:
                                      task.priority === "High"
                                        ? "#c0392b"
                                        : task.priority === "Medium"
                                        ? "#d35400"
                                        : "#2c3e50",
                                  }}
                                >
                                  {task.priority} Priority
                                </span>
                              )}
                              {task.relatedSkill && (
                                <span style={{ fontSize: "10px", color: "#666" }}>
                                  • {task.relatedSkill}
                                </span>
                              )}
                            </div>
                            <p style={{ margin: "4px 0 0", color: "#747e70", fontSize: "11px", lineHeight: "1.6" }}>
                              {task.description}
                            </p>
                          </div>
                          {task.resource && (
                            <a
                              href={task.resource}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                fontSize: "11px",
                                color: "#354fda",
                                textDecoration: "none",
                                fontWeight: "600",
                                whiteSpace: "nowrap",
                                padding: "4px 8px",
                                borderRadius: "4px",
                                background: "#f0f3ff",
                              }}
                            >
                              Docs ↗
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* PERSONAL CUSTOM LEARNING TASKS SECTION */}
          <div className="panel" style={{ marginTop: "25px" }}>
            <div className="panel-heading">
              <div>
                <h3>Personal Custom Learning Tasks ({customTasks.length})</h3>
                <p>Add specific tutorials, coding problems, or portfolio features to your daily schedule.</p>
              </div>
            </div>

            {customTasks.length > 0 && (
              <div style={{ marginBottom: "15px" }}>
                {customTasks.map((t) => (
                  <div
                    key={t.id}
                    className="task"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      padding: "10px 0",
                      borderTop: "1px solid #e6e7dd",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={t.completed}
                      onChange={() => onToggleCustomTask(t.id)}
                      style={{ width: "16px", height: "16px", accentColor: "#354fda", cursor: "pointer" }}
                    />
                    <div style={{ flex: 1 }}>
                      <strong
                        style={{
                          fontSize: "12px",
                          textDecoration: t.completed ? "line-through" : "none",
                          color: t.completed ? "#888" : "#222",
                        }}
                      >
                        {t.title}
                      </strong>
                      <span style={{ fontSize: "10px", color: "#666", marginLeft: "8px" }}>
                        ({t.relatedSkill})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveCustomTask(t.id)}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#c0392b",
                        fontSize: "13px",
                        cursor: "pointer",
                      }}
                      title="Delete task"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddCustom} style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
              <input
                type="text"
                placeholder="e.g. Implement refresh token rotation in project"
                value={newCustomTitle}
                onChange={(e) => setNewCustomTitle(e.target.value)}
                style={{
                  flex: "1 1 280px",
                  padding: "9px 12px",
                  borderRadius: "5px",
                  border: "1px solid #d8dccd",
                  fontSize: "12px",
                }}
              />
              <input
                type="text"
                placeholder="Topic / Skill (e.g. Node.js)"
                value={newCustomSkill}
                onChange={(e) => setNewCustomSkill(e.target.value)}
                style={{
                  flex: "0 1 180px",
                  padding: "9px 12px",
                  borderRadius: "5px",
                  border: "1px solid #d8dccd",
                  fontSize: "12px",
                }}
              />
              <button type="submit" className="secondary-btn" style={{ marginTop: 0 }}>
                + Add Task
              </button>
            </form>
          </div>

          <div style={{ marginTop: "25px", display: "flex", gap: "15px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => setActiveTab("Skill Analysis")}
            >
              Check Skill Gaps
            </button>
            <button
              type="button"
              className="primary-btn"
              style={{ marginTop: 0 }}
              onClick={() => setActiveTab("Interview Prep")}
            >
              Start Interview Prep <span>→</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default RoadmapView;
