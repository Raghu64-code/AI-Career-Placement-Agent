import { useEffect, useState, useCallback } from "react";
import "./App.css";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import LandingView from "./components/LandingView";
import AuthGate from "./components/AuthGate";
import DashboardView from "./components/DashboardView";
import ProfileView from "./components/ProfileView";
import SkillAnalysisView from "./components/SkillAnalysisView";
import RoadmapView from "./components/RoadmapView";
import ResumeBuilderView from "./components/ResumeBuilderView";
import InterviewPrepView from "./components/InterviewPrepView";
import JobMatchesView from "./components/JobMatchesView";
import AdminView from "./components/AdminView";
import AuthModal from "./components/AuthModal";

import {
  authApi,
  profileApi,
  skillsApi,
  roadmapApi,
  removeStoredToken,
} from "./services/api";
import { ROLE_DATA } from "./data/rolesData";

// Neutral default profile with empty values — Student Profile is the single source of truth
const defaultProfile = {
  name: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
  portfolio: "",
  degree: "",
  branch: "",
  college: "",
  graduationYear: "",
  cgpa: "",
  certificationsOverview: "",
  targetRole: "",
  experienceLevel: "",
  preferredLocation: "",
  workArrangement: "Flexible",
  careerGoal: "",
  educationHistory: [],
  technicalSkills: {
    languages: [],
    frontend: [],
    backend: [],
    databases: [],
    frameworks: [],
    tools: [],
    other: [],
  },
  projects: [],
  workExperience: [],
  certifications: [],
  achievements: [],
  additionalInfo: {
    languages: [],
    interests: [],
    otherInfo: "",
  },
};

function App() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Authentication states
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState("login");

  // Core application data states
  const [profile, setProfile] = useState(defaultProfile);
  const [profileSaved, setProfileSaved] = useState(false);
  const [skills, setSkills] = useState([]);
  const [completedTasks, setCompletedTasks] = useState([]);
  const [customTasks, setCustomTasks] = useState([]);

  // Function to load all user-scoped records from MongoDB
  const loadUserDataFromBackend = useCallback(async (authenticatedUser) => {
    try {
      const [profRes, skillsRes, roadmapRes] = await Promise.allSettled([
        profileApi.get(),
        skillsApi.get(),
        roadmapApi.get(),
      ]);

      if (profRes.status === "fulfilled" && profRes.value?.profile) {
        setProfile((prev) => ({
          ...defaultProfile,
          ...profRes.value.profile,
          name: authenticatedUser?.name || profRes.value.profile.name || prev.name,
          email: authenticatedUser?.email || profRes.value.profile.email || prev.email,
        }));
      }

      if (skillsRes.status === "fulfilled" && skillsRes.value?.skills) {
        setSkills(skillsRes.value.skills);
      }

      if (roadmapRes.status === "fulfilled" && roadmapRes.value?.roadmap) {
        setCompletedTasks(roadmapRes.value.roadmap.completedTasks || []);
        setCustomTasks(roadmapRes.value.roadmap.customTasks || []);
      }
    } catch (err) {
      console.warn("[App] Could not load user data from backend:", err.message);
    }
  }, []);

  // 1. Session verification on application mount
  useEffect(() => {
    const checkActiveSession = async () => {
      try {
        const res = await authApi.getMe();
        if (res.success && res.user) {
          setUser(res.user);
          await loadUserDataFromBackend(res.user);
          setActiveTab((prev) => (prev === "Overview" ? "Dashboard" : prev));
        }
      } catch (err) {
        // Not logged in or offline - keep local state
        console.log("[Auth] Session check:", err.message);
      } finally {
        setAuthChecking(false);
      }
    };

    checkActiveSession();
  }, [loadUserDataFromBackend]);

  // Sync profile changes to localStorage only when user is authenticated
  useEffect(() => {
    if (!user) return;
    try {
      localStorage.setItem("careerpilot_profile", JSON.stringify(profile));
    } catch (err) {
      console.error("Local storage error:", err);
    }
  }, [profile, user]);

  // Sync skills to localStorage only when user is authenticated
  useEffect(() => {
    if (!user) return;
    try {
      localStorage.setItem("careerpilot_skills", JSON.stringify(skills));
    } catch (err) {
      console.error("Local storage error:", err);
    }
  }, [skills, user]);

  // Sync completed roadmap tasks to localStorage only when user is authenticated
  useEffect(() => {
    if (!user) return;
    try {
      localStorage.setItem("careerpilot_roadmap_tasks", JSON.stringify(completedTasks));
    } catch (err) {
      console.error("Local storage error:", err);
    }
  }, [completedTasks, user]);

  // Sync personal custom tasks to localStorage only when user is authenticated
  useEffect(() => {
    if (!user) return;
    try {
      localStorage.setItem("careerpilot_personal_tasks", JSON.stringify(customTasks));
    } catch (err) {
      console.error("Local storage error:", err);
    }
  }, [customTasks, user]);

  // Transparent viva-ready Readiness Score calculation:
  // Derived strictly from student's selected target role, verified skills with proficiency weights, and completed roadmap tasks.
  const currentRoleInfo = profile.targetRole ? ROLE_DATA[profile.targetRole] : null;
  const requiredSkills = currentRoleInfo ? currentRoleInfo.requiredSkills : [];

  const matchedSkills = skills.filter((s) =>
    requiredSkills.some((req) => req.toLowerCase() === s.name.toLowerCase())
  );

  // Proficiency weighting: Advanced = 1.0, Intermediate = 0.75, Beginner = 0.50
  const proficiencyWeights = { Advanced: 1.0, Intermediate: 0.75, Beginner: 0.5 };
  let skillWeightedPoints = 0;
  matchedSkills.forEach((s) => {
    const weight = proficiencyWeights[s.proficiency] || 0.75;
    skillWeightedPoints += weight;
  });

  const skillScore =
    requiredSkills.length > 0 ? Math.round((skillWeightedPoints / requiredSkills.length) * 60) : 0;

  const allRoleTasks = currentRoleInfo ? currentRoleInfo.roadmap.flatMap((phase) => phase.tasks) : [];
  const doneRoleTasks = allRoleTasks.filter((t) => completedTasks.includes(t.id));
  const taskScore =
    allRoleTasks.length > 0 ? Math.round((doneRoleTasks.length / allRoleTasks.length) * 40) : 0;

  const readinessScore = profile.targetRole ? Math.min(100, skillScore + taskScore) : 0;

  // ---------------- AUTH HANDLERS ----------------
  const handleAuthSuccess = async (authenticatedUser) => {
    setUser(authenticatedUser);
    await loadUserDataFromBackend(authenticatedUser);
    setAuthModalOpen(false);
    setActiveTab((prev) => (prev === "Overview" ? "Dashboard" : prev));
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (err) {
      console.warn("Logout error:", err);
    } finally {
      removeStoredToken();
      setUser(null);
      // Reset to neutral blank defaults for next user
      setProfile(defaultProfile);
      setSkills([]);
      setCompletedTasks([]);
      setCustomTasks([]);
      localStorage.removeItem("careerpilot_profile");
      localStorage.removeItem("careerpilot_skills");
      localStorage.removeItem("careerpilot_roadmap_tasks");
      localStorage.removeItem("careerpilot_personal_tasks");
      localStorage.removeItem("careerpilot_resume");
      localStorage.removeItem("careerpilot_interview_progress");
      setActiveTab("Overview");
    }
  };

  // ---------------- PROFILE HANDLERS ----------------
  const handleProfileChange = (event) => {
    const { name, value } = event.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
    setProfileSaved(false);
  };

  const handleProfileSave = async (profileData) => {
    const dataToSave = profileData || profile;
    if (!user) {
      setAuthModalMode("login");
      setAuthModalOpen(true);
      throw new Error("Authentication required. Please sign in or register as a student to save your master career profile.");
    }

    try {
      localStorage.setItem("careerpilot_profile", JSON.stringify(dataToSave));
      const res = await profileApi.update(dataToSave);
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 3500);
      return {
        success: true,
        message: res?.message || "Master career profile saved successfully to MongoDB Atlas!",
      };
    } catch (err) {
      console.error("Could not save profile:", err);
      setProfileSaved(false);
      throw err;
    }
  };

  // ---------------- SKILLS HANDLERS ----------------
  const handleAddSkill = (skillObj) => {
    setSkills((current) => {
      const exists = current.some((s) => s.name.toLowerCase() === skillObj.name.toLowerCase());
      if (exists) return current;
      const updated = [...current, skillObj];
      if (user) {
        skillsApi.sync(updated).catch((e) => console.log("[Skills] Sync note:", e.message));
      }
      return updated;
    });
  };

  const handleRemoveSkill = (skillName) => {
    setSkills((current) => {
      const updated = current.filter((s) => s.name.toLowerCase() !== skillName.toLowerCase());
      if (user) {
        skillsApi.sync(updated).catch((e) => console.log("[Skills] Sync note:", e.message));
      }
      return updated;
    });
  };

  const handleUpdateProficiency = (skillName, newProficiency) => {
    setSkills((current) => {
      const updated = current.map((s) =>
        s.name.toLowerCase() === skillName.toLowerCase()
          ? { ...s, proficiency: newProficiency }
          : s
      );
      if (user) {
        skillsApi.sync(updated).catch((e) => console.log("[Skills] Sync note:", e.message));
      }
      return updated;
    });
  };

  // ---------------- ROADMAP HANDLERS ----------------
  const handleToggleTask = (taskId) => {
    setCompletedTasks((current) => {
      const updated = current.includes(taskId)
        ? current.filter((id) => id !== taskId)
        : [...current, taskId];
      if (user) {
        roadmapApi.sync({ completedTasks: updated, customTasks }).catch((e) =>
          console.log("[Roadmap] Sync note:", e.message)
        );
      }
      return updated;
    });
  };

  const handleAddCustomTask = (taskObj) => {
    setCustomTasks((current) => {
      const updated = [...current, taskObj];
      if (user) {
        roadmapApi.sync({ completedTasks, customTasks: updated }).catch((e) =>
          console.log("[Roadmap] Sync note:", e.message)
        );
      }
      return updated;
    });
  };

  const handleToggleCustomTask = (taskId) => {
    setCustomTasks((current) => {
      const updated = current.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      );
      if (user) {
        roadmapApi.sync({ completedTasks, customTasks: updated }).catch((e) =>
          console.log("[Roadmap] Sync note:", e.message)
        );
      }
      return updated;
    });
  };

  const handleRemoveCustomTask = (taskId) => {
    setCustomTasks((current) => {
      const updated = current.filter((t) => t.id !== taskId);
      if (user) {
        roadmapApi.sync({ completedTasks, customTasks: updated }).catch((e) =>
          console.log("[Roadmap] Sync note:", e.message)
        );
      }
      return updated;
    });
  };

  if (authChecking) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#f5f4ed" }}>
        <div style={{ textAlign: "center" }}>
          <div className="brand-icon" style={{ margin: "0 auto 16px" }}>CP</div>
          <h3 style={{ margin: "0 0 6px", fontFamily: "Space Grotesk, sans-serif" }}>CareerPilot</h3>
          <p style={{ margin: 0, fontSize: "13px", color: "#6b7280" }}>Initializing secure student workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* SIDEBAR NAVIGATION */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        mobileNavOpen={mobileNavOpen}
        setMobileNavOpen={setMobileNavOpen}
        user={user}
      />

      {/* MAIN CONTENT AREA */}
      <main className="main-content">
        <Topbar
          activeTab={activeTab}
          profile={profile}
          setMobileNavOpen={setMobileNavOpen}
          user={user}
          onLogout={handleLogout}
          onOpenAuth={() => {
            setAuthModalMode("login");
            setAuthModalOpen(true);
          }}
        />

        {/* NAVIGATION VIEWS */}
        {activeTab === "Overview" && (
          <LandingView
            user={user}
            onOpenAuth={(mode) => {
              setAuthModalMode(mode || "register");
              setAuthModalOpen(true);
            }}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === "Dashboard" && (
          user ? (
            <DashboardView
              profile={profile}
              skills={skills}
              completedTasks={completedTasks}
              customTasks={customTasks}
              readinessScore={readinessScore}
              skillScore={skillScore}
              taskScore={taskScore}
              totalRoleSkills={requiredSkills.length}
              totalRoleTasks={allRoleTasks.length}
              setActiveTab={setActiveTab}
            />
          ) : (
            <AuthGate
              tabName="Student Readiness Dashboard"
              onOpenAuth={(mode) => {
                setAuthModalMode(mode || "login");
                setAuthModalOpen(true);
              }}
            />
          )
        )}

        {activeTab === "Student Profile" && (
          user ? (
            <ProfileView
              profile={profile}
              onProfileChange={handleProfileChange}
              onSave={handleProfileSave}
              profileSaved={profileSaved}
              setProfile={setProfile}
              user={user}
            />
          ) : (
            <AuthGate
              tabName="Student Master Profile"
              onOpenAuth={(mode) => {
                setAuthModalMode(mode || "login");
                setAuthModalOpen(true);
              }}
            />
          )
        )}

        {activeTab === "Career Roadmap" && (
          user ? (
            <RoadmapView
              profile={profile}
              completedTasks={completedTasks}
              onToggleTask={handleToggleTask}
              customTasks={customTasks}
              onAddCustomTask={handleAddCustomTask}
              onToggleCustomTask={handleToggleCustomTask}
              onRemoveCustomTask={handleRemoveCustomTask}
              setActiveTab={setActiveTab}
            />
          ) : (
            <AuthGate
              tabName="Career Roadmap"
              onOpenAuth={(mode) => {
                setAuthModalMode(mode || "login");
                setAuthModalOpen(true);
              }}
            />
          )
        )}

        {activeTab === "Skill Analysis" && (
          user ? (
            <SkillAnalysisView
              profile={profile}
              skills={skills}
              onAddSkill={handleAddSkill}
              onRemoveSkill={handleRemoveSkill}
              onUpdateProficiency={handleUpdateProficiency}
              setActiveTab={setActiveTab}
            />
          ) : (
            <AuthGate
              tabName="Skill Gap Analysis"
              onOpenAuth={(mode) => {
                setAuthModalMode(mode || "login");
                setAuthModalOpen(true);
              }}
            />
          )
        )}

        {activeTab === "Resume Builder" && (
          user ? (
            <ResumeBuilderView profile={profile} skills={skills} user={user} />
          ) : (
            <AuthGate
              tabName="ATS Resume Builder & Analyzer"
              onOpenAuth={(mode) => {
                setAuthModalMode(mode || "login");
                setAuthModalOpen(true);
              }}
            />
          )
        )}

        {activeTab === "Interview Prep" && (
          user ? (
            <InterviewPrepView key={user._id} profile={profile} />
          ) : (
            <AuthGate
              tabName="AI Interview Preparation"
              onOpenAuth={(mode) => {
                setAuthModalMode(mode || "login");
                setAuthModalOpen(true);
              }}
            />
          )
        )}

        {activeTab === "Job Matches" && (
          user ? (
            <JobMatchesView profile={profile} setActiveTab={setActiveTab} />
          ) : (
            <AuthGate
              tabName="Verified Job Matches"
              onOpenAuth={(mode) => {
                setAuthModalMode(mode || "login");
                setAuthModalOpen(true);
              }}
            />
          )
        )}

        {activeTab === "Admin Console" && user?.role === "admin" && (
          <AdminView />
        )}

        {activeTab === "Admin Console" && user?.role !== "admin" && (
          <div className="feature-page">
            <div className="card" style={{ padding: "40px", textAlign: "center" }}>
              <span style={{ fontSize: "36px" }}>🔒</span>
              <h2>Administrative Console Restricted</h2>
              <p style={{ color: "#6b7280", maxWidth: "420px", margin: "10px auto 20px" }}>
                This section is reserved for platform administrators. Please sign in with an administrative account to view platform metrics and manage accounts.
              </p>
              <button
                type="button"
                className="primary-btn"
                onClick={() => {
                  setAuthModalMode("login");
                  setAuthModalOpen(true);
                }}
              >
                Sign In as Administrator
              </button>
            </div>
          </div>
        )}
      </main>

      {/* AUTHENTICATION MODAL */}
      <AuthModal
        key={`${authModalOpen ? "open" : "closed"}-${authModalMode}`}
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        initialMode={authModalMode}
      />
    </div>
  );
}

export default App;
