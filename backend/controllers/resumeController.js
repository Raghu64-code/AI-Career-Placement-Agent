import { Resume } from "../models/Resume.js";

/**
 * @route   GET /api/resume
 * @desc    Get student's saved resume data
 * @access  Private
 */
export const getResume = async (req, res, next) => {
  try {
    let resume = await Resume.findOne({ user: req.user._id });

    if (!resume) {
      resume = await Resume.create({
        user: req.user._id,
        targetRole: "",
        targetJobDescription: "",
        personal: {
          fullName: req.user.name || "",
          email: req.user.email || "",
          phone: "",
          location: "",
          linkedin: "",
          github: "",
          portfolio: "",
        },
        summary: "",
        sectionSettings: [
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
        education: [],
        experience: [],
        projects: [],
        skillsCategorized: {
          languages: [],
          frontend: [],
          backend: [],
          databases: [],
          frameworks: [],
          tools: [],
          other: [],
        },
        skillsRaw: [],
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
      resume,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/resume
 * @desc    Save/update student's full resume document
 * @access  Private
 */
export const updateResume = async (req, res, next) => {
  try {
    const {
      targetRole = "",
      targetJobDescription = "",
      personal = {},
      summary = "",
      sectionSettings = [],
      education = [],
      experience = [],
      projects = [],
      skillsCategorized = {},
      skillsRaw = [],
      certifications = [],
      achievements = [],
      additionalInfo = {},
    } = req.body;

    const safePersonal = {
      fullName: String(personal.fullName || "").trim(),
      email: String(personal.email || "").trim(),
      phone: String(personal.phone || "").trim(),
      location: String(personal.location || "").trim(),
      linkedin: String(personal.linkedin || "").trim(),
      github: String(personal.github || "").trim(),
      portfolio: String(personal.portfolio || "").trim(),
    };

    const cleanArray = (arr) => (Array.isArray(arr) ? arr : []);

    const resume = await Resume.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          targetRole: String(targetRole || "").trim(),
          targetJobDescription: String(targetJobDescription || "").trim(),
          personal: safePersonal,
          summary: String(summary || "").trim(),
          sectionSettings: cleanArray(sectionSettings),
          education: cleanArray(education),
          experience: cleanArray(experience),
          projects: cleanArray(projects),
          skillsCategorized: {
            languages: cleanArray(skillsCategorized?.languages),
            frontend: cleanArray(skillsCategorized?.frontend),
            backend: cleanArray(skillsCategorized?.backend),
            databases: cleanArray(skillsCategorized?.databases),
            frameworks: cleanArray(skillsCategorized?.frameworks),
            tools: cleanArray(skillsCategorized?.tools),
            other: cleanArray(skillsCategorized?.other),
          },
          skillsRaw: cleanArray(skillsRaw),
          certifications: cleanArray(certifications),
          achievements: cleanArray(achievements),
          additionalInfo: {
            languages: cleanArray(additionalInfo?.languages),
            interests: cleanArray(additionalInfo?.interests),
            otherInfo: String(additionalInfo?.otherInfo || "").trim(),
          },
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Resume saved successfully.",
      resume,
    });
  } catch (error) {
    next(error);
  }
};
    
