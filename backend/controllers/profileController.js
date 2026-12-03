import { Profile } from "../models/Profile.js";
import { RoadmapProgress } from "../models/RoadmapProgress.js";

// Validation helpers
const isValidEmail = (email) => {
  if (!email || typeof email !== "string") return false;
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim());
};

const sanitizeUrl = (urlStr) => {
  if (!urlStr || typeof urlStr !== "string") return "";
  let trimmed = urlStr.trim();
  if (!trimmed) return "";
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }
  try {
    const parsed = new URL(trimmed);
    if (!["http:", "https:"].includes(parsed.protocol)) return "";
    if (!parsed.hostname || !parsed.hostname.includes(".")) return "";
    return trimmed;
  } catch {
    return "";
  }
};

const deduplicateStrings = (arr) => {
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  const result = [];
  for (const item of arr) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (!trimmed) continue;
    const lower = trimmed.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      result.push(trimmed);
    }
  }
  return result;
};

/**
 * @route   GET /api/profile
 * @desc    Get current student's saved Master Career Profile
 * @access  Private (Authenticated student)
 */
export const getProfile = async (req, res, next) => {
  try {
    let profile = await Profile.findOne({ user: req.user._id });

    // If profile does not exist yet, create default profile structure
    if (!profile) {
      profile = await Profile.create({
        user: req.user._id,
        name: req.user.name || "",
        email: req.user.email || "",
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
        targetRole: "",
        experienceLevel: "",
        preferredLocation: "",
        workArrangement: "Flexible",
        careerGoal: "",
        certificationsOverview: "",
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
      });
    }

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/profile
 * @desc    Update or create student's Master Career Profile
 * @access  Private (Authenticated student)
 */
export const updateProfile = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      location,
      linkedin,
      github,
      portfolio,
      degree,
      branch,
      college,
      graduationYear,
      cgpa,
      targetRole,
      experienceLevel,
      preferredLocation,
      workArrangement,
      careerGoal,
      certificationsOverview,
      educationHistory,
      technicalSkills,
      projects,
      workExperience,
      certifications,
      achievements,
      additionalInfo,
    } = req.body;

    // 1. Validation of critical top-level fields
    const safeName = name !== undefined ? String(name).trim() : req.user.name || "";
    if (name !== undefined && !safeName) {
      return res.status(400).json({
        success: false,
        message: "Full name is required and cannot be empty.",
        field: "name",
      });
    }

    const safeEmail = email !== undefined ? String(email).trim().toLowerCase() : (req.user.email || "").toLowerCase();
    if (email !== undefined && !isValidEmail(safeEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
        field: "email",
      });
    }

    const safePhone = phone !== undefined ? String(phone).trim() : "";
    if (safePhone && (safePhone.length > 25 || !/^\+?[0-9\s\-()]{7,25}$/.test(safePhone))) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid phone number format (e.g. +91 98765 43210).",
        field: "phone",
      });
    }

    const safeTargetRole = targetRole !== undefined ? String(targetRole).trim() : "";
    const allowedArrangements = ["Flexible", "Remote", "Hybrid", "On-site"];
    const safeArrangement = allowedArrangements.includes(workArrangement)
      ? workArrangement
      : "Flexible";

    // Clean and filter arrays
    const cleanArray = (arr) => (Array.isArray(arr) ? arr : []);

    // Filter valid education entries (require either institution or degree)
    const safeEducation = cleanArray(educationHistory)
      .map((item) => ({
        id: item.id || `edu-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        institution: String(item.institution || "").trim(),
        degree: String(item.degree || "").trim(),
        branch: String(item.branch || "").trim(),
        startYear: String(item.startYear || "").trim(),
        graduationYear: String(item.graduationYear || "").trim(),
        score: String(item.score || "").trim(),
        academicAchievements: String(item.academicAchievements || "").trim(),
        relevantCoursework: String(item.relevantCoursework || "").trim(),
      }))
      .filter((e) => e.institution || e.degree);

    // Filter valid project entries (require title)
    const safeProjects = cleanArray(projects)
      .map((item) => ({
        id: item.id || `proj-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        title: String(item.title || "").trim(),
        description: String(item.description || "").trim(),
        technologies: String(item.technologies || "").trim(),
        role: String(item.role || "").trim(),
        keyFeatures: String(item.keyFeatures || "").trim(),
        measurableOutcomes: String(item.measurableOutcomes || "").trim(),
        githubUrl: sanitizeUrl(item.githubUrl),
        liveUrl: sanitizeUrl(item.liveUrl),
        duration: String(item.duration || "").trim(),
      }))
      .filter((p) => p.title);

    // Filter valid experience entries (require organization or title)
    const safeExperience = cleanArray(workExperience)
      .map((item) => ({
        id: item.id || `exp-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        organization: String(item.organization || "").trim(),
        title: String(item.title || "").trim(),
        employmentType: ["Full-time", "Internship", "Part-time", "Contract", "Freelance", "Other"].includes(item.employmentType)
          ? item.employmentType
          : "Internship",
        startDate: String(item.startDate || "").trim(),
        endDate: String(item.endDate || "").trim(),
        responsibilities: String(item.responsibilities || "").trim(),
        achievements: String(item.achievements || "").trim(),
        technologies: String(item.technologies || "").trim(),
      }))
      .filter((exp) => exp.organization || exp.title);

    // Filter valid certifications (require name)
    const safeCertifications = cleanArray(certifications)
      .map((item) => ({
        id: item.id || `cert-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        name: String(item.name || "").trim(),
        issuer: String(item.issuer || "").trim(),
        issueDate: String(item.issueDate || "").trim(),
        credentialId: String(item.credentialId || "").trim(),
        credentialUrl: sanitizeUrl(item.credentialUrl),
      }))
      .filter((c) => c.name);

    // Filter valid achievements (require title)
    const safeAchievements = cleanArray(achievements)
      .map((item) => ({
        id: item.id || `ach-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        title: String(item.title || "").trim(),
        category: ["Award", "Hackathon", "Coding Achievement", "Leadership", "Volunteering", "Extracurricular", "Other"].includes(item.category)
          ? item.category
          : "Award",
        description: String(item.description || "").trim(),
        year: String(item.year || "").trim(),
      }))
      .filter((a) => a.title);

    // Deduplicate and sanitize categorized technical skills
    const safeTechnicalSkills = {
      languages: deduplicateStrings(technicalSkills?.languages),
      frontend: deduplicateStrings(technicalSkills?.frontend),
      backend: deduplicateStrings(technicalSkills?.backend),
      databases: deduplicateStrings(technicalSkills?.databases),
      frameworks: deduplicateStrings(technicalSkills?.frameworks),
      tools: deduplicateStrings(technicalSkills?.tools),
      other: deduplicateStrings(technicalSkills?.other),
    };

    // Deduplicate and sanitize additional info
    const safeAdditionalInfo = {
      languages: deduplicateStrings(additionalInfo?.languages),
      interests: deduplicateStrings(additionalInfo?.interests),
      otherInfo: String(additionalInfo?.otherInfo || "").trim(),
    };

    // Derive primary academic fields with fallback to primary education entry
    const primaryEdu = safeEducation[0] || null;
    const safeDegree = degree !== undefined ? String(degree).trim() : (primaryEdu?.degree || "");
    const safeCollege = college !== undefined ? String(college).trim() : (primaryEdu?.institution || "");
    const safeBranch = branch !== undefined ? String(branch).trim() : (primaryEdu?.branch || "");
    const safeGraduationYear = graduationYear !== undefined ? String(graduationYear).trim() : (primaryEdu?.graduationYear || "");
    const safeCgpa = cgpa !== undefined ? String(cgpa).trim() : (primaryEdu?.score || "");

    const updateData = {
      name: safeName,
      email: safeEmail,
      phone: safePhone,
      location: location !== undefined ? String(location).trim() : "",
      linkedin: sanitizeUrl(linkedin),
      github: sanitizeUrl(github),
      portfolio: sanitizeUrl(portfolio),

      degree: safeDegree,
      branch: safeBranch,
      college: safeCollege,
      graduationYear: safeGraduationYear,
      cgpa: safeCgpa,

      targetRole: safeTargetRole,
      experienceLevel: experienceLevel !== undefined ? String(experienceLevel).trim() : "",
      preferredLocation: preferredLocation !== undefined ? String(preferredLocation).trim() : "",
      workArrangement: safeArrangement,
      careerGoal: careerGoal !== undefined ? String(careerGoal).trim() : "",
      certificationsOverview: certificationsOverview !== undefined ? String(certificationsOverview).trim() : "",

      educationHistory: safeEducation,
      technicalSkills: safeTechnicalSkills,
      projects: safeProjects,
      workExperience: safeExperience,
      certifications: safeCertifications,
      achievements: safeAchievements,
      additionalInfo: safeAdditionalInfo,
    };

    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { $set: updateData },
      { new: true, upsert: true, runValidators: true }
    );

    // Keep RoadmapProgress.targetRole synchronized with Student Profile
    if (updateData.targetRole) {
      await RoadmapProgress.findOneAndUpdate(
        { user: req.user._id },
        { $set: { targetRole: updateData.targetRole } },
        { upsert: true }
      );
    }

    res.status(200).json({
      success: true,
      message: "Master career profile saved successfully.",
      profile,
    });
  } catch (error) {
    next(error);
  }
};
