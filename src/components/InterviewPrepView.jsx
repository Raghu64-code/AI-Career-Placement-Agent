import { useEffect, useState } from "react";
import { INTERVIEW_QUESTIONS } from "../data/rolesData";

function loadStoredProgress() {
  try {
    const saved = localStorage.getItem("careerpilot_interview_progress");
    return saved ? JSON.parse(saved) : { notes: {}, practiced: [] };
  } catch {
    return { notes: {}, practiced: [] };
  }
}

function InterviewPrepView({ profile }) {
  const topics = Object.keys(INTERVIEW_QUESTIONS);
  const [selectedTopic, setSelectedTopic] = useState("Java");
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [expandedIndex, setExpandedIndex] = useState(0);

  const [progress, setProgress] = useState(loadStoredProgress);

  useEffect(() => {
    try {
      localStorage.setItem("careerpilot_interview_progress", JSON.stringify(progress));
    } catch (err) {
      console.error("Failed to save interview progress:", err);
    }
  }, [progress]);

  const rawQuestions = INTERVIEW_QUESTIONS[selectedTopic] || [];
  const filteredQuestions =
    difficultyFilter === "All"
      ? rawQuestions
      : rawQuestions.filter((q) => q.difficulty === difficultyFilter);

  const handleTogglePracticed = (questionId) => {
    setProgress((prev) => {
      const isAlready = prev.practiced.includes(questionId);
      return {
        ...prev,
        practiced: isAlready
          ? prev.practiced.filter((id) => id !== questionId)
          : [...prev.practiced, questionId],
      };
    });
  };

  const handleNoteChange = (questionId, text) => {
    setProgress((prev) => ({
      ...prev,
      notes: { ...prev.notes, [questionId]: text },
    }));
  };

  const topicPracticedCount = rawQuestions.filter((q) => progress.practiced.includes(q.id)).length;
  const topicProgressPercent = rawQuestions.length > 0 ? Math.round((topicPracticedCount / rawQuestions.length) * 100) : 0;

  return (
    <div className="feature-page">
      <div className="eyebrow">TECHNICAL & PLACEMENT INTERVIEW PREPARATION</div>
      <h1>Interview Question Bank & Practice Workspace</h1>
      <p className="feature-intro">
        Topic-wise high-frequency technical and behavioral interview questions curated for software engineering placement drives.
        Practice delivering responses, evaluate model explanations, and track your revision progress.
        {profile?.targetRole && (
          <span style={{ display: "block", marginTop: "6px", color: "#354fda", fontWeight: "600" }}>
            Current Target Track: {profile.targetRole}
          </span>
        )}
      </p>

      {/* TOPIC SELECTOR TABS */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", margin: "20px 0 15px" }}>
        {topics.map((topic) => (
          <button
            key={topic}
            type="button"
            onClick={() => {
              setSelectedTopic(topic);
              setExpandedIndex(0);
            }}
            style={{
              padding: "8px 14px",
              borderRadius: "20px",
              border: "1px solid",
              borderColor: selectedTopic === topic ? "#354fda" : "#d8dccd",
              background: selectedTopic === topic ? "#354fda" : "#fffef9",
              color: selectedTopic === topic ? "#ffffff" : "#19241e",
              fontWeight: selectedTopic === topic ? "700" : "500",
              fontSize: "12px",
              cursor: "pointer",
            }}
          >
            {topic}
          </button>
        ))}
      </div>

      {/* DIFFICULTY FILTER & PROGRESS STATS BAR */}
      <div
        className="panel"
        style={{
          maxWidth: "850px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          margin: "0 0 20px",
          padding: "14px 18px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontSize: "11px", fontWeight: "700" }}>Difficulty:</span>
          {["All", "Beginner", "Intermediate", "Advanced"].map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => setDifficultyFilter(diff)}
              style={{
                padding: "4px 9px",
                fontSize: "11px",
                borderRadius: "4px",
                border: "1px solid",
                borderColor: difficultyFilter === diff ? "#354fda" : "#cfd3c2",
                background: difficultyFilter === diff ? "#eef2ff" : "#fff",
                color: difficultyFilter === diff ? "#354fda" : "#444",
                fontWeight: difficultyFilter === diff ? "700" : "400",
                cursor: "pointer",
              }}
            >
              {diff}
            </button>
          ))}
        </div>

        <div style={{ fontSize: "11px", color: "#555" }}>
          Topic Progress: <strong>{topicPracticedCount} / {rawQuestions.length} Practiced ({topicProgressPercent}%)</strong>
        </div>
      </div>

      {/* QUESTIONS ACCORDION LIST */}
      <div style={{ display: "grid", gap: "14px", maxWidth: "850px" }}>
        {filteredQuestions.map((item, idx) => {
          const isOpen = expandedIndex === idx;
          const isPracticed = progress.practiced.includes(item.id);

          return (
            <div
              key={item.id || idx}
              className="panel"
              style={{
                borderColor: isOpen ? "#354fda" : isPracticed ? "#c9de9a" : "#dedfd4",
                background: isOpen ? "#fbfcff" : isPracticed ? "#fafdf4" : "#fffef9",
                transition: "border-color 0.2s, background 0.2s",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  cursor: "pointer",
                  gap: "12px",
                }}
                onClick={() => setExpandedIndex(isOpen ? -1 : idx)}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px", flex: 1, minWidth: 0 }}>
                  <span
                    style={{
                      width: "30px",
                      height: "30px",
                      display: "grid",
                      placeItems: "center",
                      borderRadius: "6px",
                      background: isPracticed ? "#d9ff70" : isOpen ? "#354fda" : "#e9edda",
                      color: isPracticed ? "#18251e" : isOpen ? "white" : "#354fda",
                      fontWeight: "700",
                      fontSize: "11px",
                      flexShrink: 0,
                    }}
                  >
                    {isPracticed ? "✓" : `Q${idx + 1}`}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap", marginBottom: "3px" }}>
                      <span
                        style={{
                          fontSize: "9px",
                          fontWeight: "700",
                          padding: "2px 6px",
                          borderRadius: "3px",
                          background:
                            item.difficulty === "Advanced"
                              ? "#ffedeb"
                              : item.difficulty === "Intermediate"
                              ? "#fff4e5"
                              : "#eef8eb",
                          color:
                            item.difficulty === "Advanced"
                              ? "#c0392b"
                              : item.difficulty === "Intermediate"
                              ? "#d35400"
                              : "#27ae60",
                        }}
                      >
                        {item.difficulty}
                      </span>
                      {item.relevantRoles && (
                        <span style={{ fontSize: "10px", color: "#666" }}>
                          • Relevant: {item.relevantRoles.slice(0, 2).join(", ")}
                        </span>
                      )}
                    </div>
                    <strong style={{ fontSize: "14px", color: "#111" }}>{item.q}</strong>
                  </div>
                </div>
                <span style={{ fontSize: "18px", color: "#354fda", fontWeight: "700", flexShrink: 0 }}>
                  {isOpen ? "−" : "+"}
                </span>
              </div>

              {isOpen && (
                <div style={{ marginTop: "16px", paddingTop: "14px", borderTop: "1px solid #e6e7dd" }}>
                  <div
                    style={{
                      fontSize: "10px",
                      fontWeight: "700",
                      color: "#465d39",
                      letterSpacing: "1px",
                      marginBottom: "6px",
                    }}
                  >
                    MODEL EXPLANATION & KEY POINTS
                  </div>
                  <p style={{ fontSize: "12px", lineHeight: "1.8", color: "#2d3748", margin: "0 0 16px" }}>
                    {item.a}
                  </p>

                  {/* SELF-PRACTICE WORKSPACE */}
                  <div style={{ background: "#f5f6ee", padding: "14px", borderRadius: "6px", marginBottom: "12px" }}>
                    <label
                      htmlFor={`note-${item.id}`}
                      style={{ fontSize: "11px", fontWeight: "700", display: "block", marginBottom: "6px" }}
                    >
                      ✏️ Practice Your Response / Interview Notes:
                    </label>
                    <textarea
                      id={`note-${item.id}`}
                      rows="3"
                      style={{
                        width: "100%",
                        padding: "8px 10px",
                        borderRadius: "4px",
                        border: "1px solid #cfd3c2",
                        font: "inherit",
                        fontSize: "12px",
                        background: "#fff",
                        lineHeight: "1.5",
                      }}
                      placeholder="Type your own structured response or key bullet points to rehearse..."
                      value={progress.notes[item.id] || ""}
                      onChange={(e) => handleNoteChange(item.id, e.target.value)}
                    />
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                    <button
                      type="button"
                      onClick={() => handleTogglePracticed(item.id)}
                      style={{
                        padding: "7px 14px",
                        borderRadius: "5px",
                        border: "1px solid",
                        borderColor: isPracticed ? "#27ae60" : "#354fda",
                        background: isPracticed ? "#eef8eb" : "#354fda",
                        color: isPracticed ? "#27ae60" : "#ffffff",
                        fontWeight: "700",
                        fontSize: "11px",
                        cursor: "pointer",
                      }}
                    >
                      {isPracticed ? "✓ Marked as Practiced" : "Mark as Practiced"}
                    </button>
                    <span style={{ fontSize: "10px", color: "#777" }}>
                      Self-paced interview practice session
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default InterviewPrepView;
