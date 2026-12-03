import mongoose from "mongoose";

const educationItemSchema = new mongoose.Schema({
  id: { type: String, default: () => `edu-${Date.now()}-${Math.random().toString(36).substr(2, 5)}` },
  institution: { type: String, default: "", trim: true },
  degree: { type: String, default: "", trim: true },
  branch: { type: String, default: "", trim: true },
  startYear: { type: String, default: "", trim: true },
  graduationYear: { type: String, default: "", trim: true },
  score: { type: String, default: "", trim: true },
  academicAchievements: { type: String, default: "", trim: true },
  relevantCoursework: { type: String, default: "", trim: true },
});

const projectItemSchema = new mongoose.Schema({
  id: { type: String, default: () => `proj-${Date.now()}-${Math.random().toString(36).substr(2, 5)}` },
  title: { type: String, default: "", trim: true },
  description: { type: String, default: "", trim: true },
  technologies: { type: String, default: "", trim: true },
  role: { type: String, default: "", trim: true },
  keyFeatures: { type: String, default: "", trim: true },
  measurableOutcomes: { type: String, default: "", trim: true },
  githubUrl: { type: String, default: "", trim: true },
  liveUrl: { type: String, default: "", trim: true },
  duration: { type: String, default: "", trim: true },
});

const experienceItemSchema = new mongoose.Schema({
  id: { type: String, default: () => `exp-${Date.now()}-${Math.random().toString(36).substr(2, 5)}` },
  organization: { type: String, default: "", trim: true },
  title: { type: String, default: "", trim: true },
  employmentType: {
    type: String,
    enum: ["Full-time", "Internship", "Part-time", "Contract", "Freelance", "Other"],
    default: "Internship",
  },
  startDate: { type: String, default: "", trim: true },
  endDate: { type: String, default: "", trim: true },
  responsibilities: { type: String, default: "", trim: true },
  achievements: { type: String, default: "", trim: true },
  technologies: { type: String, default: "", trim: true },
});

const certificationItemSchema = new mongoose.Schema({
  id: { type: String, default: () => `cert-${Date.now()}-${Math.random().toString(36).substr(2, 5)}` },
  name: { type: String, default: "", trim: true },
  issuer: { type: String, default: "", trim: true },
  issueDate: { type: String, default: "", trim: true },
  credentialId: { type: String, default: "", trim: true },
  credentialUrl: { type: String, default: "", trim: true },
});

const achievementItemSchema = new mongoose.Schema({
  id: { type: String, default: () => `ach-${Date.now()}-${Math.random().toString(36).substr(2, 5)}` },
  title: { type: String, default: "", trim: true },
  category: {
    type: String,
    enum: ["Award", "Hackathon", "Coding Achievement", "Leadership", "Volunteering", "Extracurricular", "Other"],
    default: "Award",
  },
  description: { type: String, default: "", trim: true },
  year: { type: String, default: "", trim: true },
});

const technicalSkillsSchema = new mongoose.Schema({
  languages: { type: [String], default: [] },
  frontend: { type: [String], default: [] },
  backend: { type: [String], default: [] },
  databases: { type: [String], default: [] },
  frameworks: { type: [String], default: [] },
  tools: { type: [String], default: [] },
  other: { type: [String], default: [] },
});

const additionalInfoSchema = new mongoose.Schema({
  languages: { type: [String], default: [] },
  interests: { type: [String], default: [] },
  otherInfo: { type: String, default: "", trim: true },
});

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    // Personal details (with top-level backward compatibility)
    name: { type: String, default: "", trim: true },
    email: { type: String, default: "", trim: true },
    phone: { type: String, default: "", trim: true },
    location: { type: String, default: "", trim: true },
    linkedin: { type: String, default: "", trim: true },
    github: { type: String, default: "", trim: true },
    portfolio: { type: String, default: "", trim: true },

    // Primary academic overview
    degree: { type: String, default: "", trim: true },
    branch: { type: String, default: "", trim: true },
    college: { type: String, default: "", trim: true },
    graduationYear: { type: String, default: "", trim: true },
    cgpa: { type: String, default: "", trim: true },

    // Career goals & target role
    targetRole: { type: String, default: "", trim: true },
    experienceLevel: { type: String, default: "", trim: true },
    preferredLocation: { type: String, default: "", trim: true },
    workArrangement: {
      type: String,
      enum: ["Flexible", "Remote", "Hybrid", "On-site"],
      default: "Flexible",
    },
    careerGoal: { type: String, default: "", trim: true },
    certificationsOverview: { type: String, default: "", trim: true },

    // Master Career Profile Collections
    educationHistory: { type: [educationItemSchema], default: [] },
    technicalSkills: { type: technicalSkillsSchema, default: () => ({}) },
    projects: { type: [projectItemSchema], default: [] },
    workExperience: { type: [experienceItemSchema], default: [] },
    certifications: { type: [certificationItemSchema], default: [] },
    achievements: { type: [achievementItemSchema], default: [] },
    additionalInfo: { type: additionalInfoSchema, default: () => ({}) },
  },
  {
    timestamps: true,
  }
);

export const Profile = mongoose.model("Profile", profileSchema);
