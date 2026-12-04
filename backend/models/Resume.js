import mongoose from "mongoose";

const educationSchema = new mongoose.Schema({
  id: String,
  degree: String,
  branch: String,
  institution: String,
  year: String,
  score: String,
  academicAchievements: String,
  relevantCoursework: String,
});

const experienceSchema = new mongoose.Schema({
  id: String,
  company: String,
  role: String,
  employmentType: String,
  duration: String,
  description: String,
  achievements: String,
  technologies: String,
});

const projectSchema = new mongoose.Schema({
  id: String,
  title: String,
  tech: String,
  role: String,
  keyFeatures: String,
  measurableOutcomes: String,
  liveUrl: String,
  githubUrl: String,
  description: String,
  highlights: String,
  duration: String,
});

const certificationSchema = new mongoose.Schema({
  id: String,
  name: String,
  issuer: String,
  year: String,
  url: String,
  credentialId: String,
});

const achievementSchema = new mongoose.Schema({
  id: String,
  title: String,
  category: String,
  description: String,
  year: String,
});

const sectionSettingSchema = new mongoose.Schema({
  id: String,
  label: String,
  enabled: { type: Boolean, default: true },
  order: Number,
});

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    targetRole: { type: String, default: "" },
    targetJobDescription: { type: String, default: "" },
    personal: {
      fullName: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      location: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      github: { type: String, default: "" },
      portfolio: { type: String, default: "" },
    },
    summary: { type: String, default: "" },
    sectionSettings: {
      type: [sectionSettingSchema],
      default: () => [
        { id: "personal", label: "Contact Information", enabled: true, order: 0 },
        { id: "summary", label: "Professional Summary", enabled: true, order: 1 },
        { id: "education", label: "Education", enabled: true, order: 2 },
        { id: "skills", label: "Technical Skills", enabled: true, order: 3 },
        { id: "projects", label: "Projects", enabled: true, order: 4 },
        { id: "experience", label: "Work Experience & Internships", enabled: true, order: 5 },
        { id: "certifications", label: "Certifications", enabled: true, order: 6 },
        { id: "achievements", label: "Achievements & Activities", enabled: true, order: 7 },
        { id: "additional", label: "Additional Information", enabled: true, order: 8 },
      ],
    },
    education: [educationSchema],
    experience: [experienceSchema],
    projects: [projectSchema],
    skillsCategorized: {
      languages: { type: [String], default: [] },
      frontend: { type: [String], default: [] },
      backend: { type: [String], default: [] },
      databases: { type: [String], default: [] },
      frameworks: { type: [String], default: [] },
      tools: { type: [String], default: [] },
      other: { type: [String], default: [] },
    },
    skillsRaw: { type: [String], default: [] },
    certifications: [certificationSchema],
    achievements: [achievementSchema],
    additionalInfo: {
      languages: { type: [String], default: [] },
      interests: { type: [String], default: [] },
      otherInfo: { type: String, default: "" },
    },
  },
  {
    timestamps: true,
  }
);

export const Resume = mongoose.model("Resume", resumeSchema);
   
