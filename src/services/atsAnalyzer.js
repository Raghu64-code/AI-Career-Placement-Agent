/**
 * CareerPilot ATS Analysis Engine
 * Evaluates Resume Quality & Job Description Keyword Match
 * Strictly deterministic, transparent, and derived from actual resume content.
 */

// Common action verbs prized in engineering and technical resumes
export const ACTION_VERBS = [
  "built",
  "developed",
  "engineered",
  "implemented",
  "designed",
  "architected",
  "optimized",
  "spearheaded",
  "accelerated",
  "scaled",
  "delivered",
  "reduced",
  "automated",
  "created",
  "integrated",
  "deployed",
  "refactored",
  "analyzed",
  "orchestrated",
  "collaborated",
  "managed",
  "led",
  "enhanced",
  "resolved",
  "maintained",
  "configured",
  "debugged",
  "formulated",
  "established",
  "executed",
  "streamlined",
  "programmed",
];

// Curated dictionary of technology and software domain keywords
export const TECH_KEYWORDS_DICTIONARY = [
  // Programming Languages
  "javascript", "typescript", "python", "java", "c++", "c#", "c", "golang", "go",
  "rust", "ruby", "php", "swift", "kotlin", "scala", "r", "sql", "html", "css",
  "html5", "css3", "sass", "bash", "shell", "dart",

  // Frontend Technologies
  "react", "react.js", "next.js", "vue", "vue.js", "angular", "redux", "zustand",
  "tailwind", "tailwind css", "bootstrap", "material ui", "chakra ui", "webpack",
  "vite", "responsive design", "single page application", "spa", "dom",

  // Backend Technologies & APIs
  "node.js", "express", "express.js", "django", "flask", "fastapi", "spring",
  "spring boot", "asp.net", "nest.js", "graphql", "rest api", "restful api",
  "rest", "microservices", "websockets", "jwt", "oauth", "cors",

  // Databases & Storage
  "mongodb", "postgresql", "postgres", "mysql", "sqlite", "redis", "dynamodb",
  "oracle", "nosql", "prisma", "mongoose", "typeorm", "elasticsearch", "cassandra",

  // Cloud & DevOps
  "aws", "amazon web services", "azure", "gcp", "google cloud", "docker",
  "kubernetes", "ci/cd", "github actions", "jenkins", "terraform", "linux",
  "nginx", "serverless", "cloud computing", "lambda",

  // Engineering Practices & Tools
  "git", "github", "gitlab", "jira", "postman", "agile", "scrum", "unit testing",
  "jest", "cypress", "automated testing", "clean code", "system design",
  "data structures", "algorithms", "dsa", "object-oriented programming", "oop",
  "mvc", "mvvm", "problem solving"
];

/**
 * Extracts normalized text content from all resume fields
 */
function extractResumeText(resume) {
  const parts = [];

  // Personal & summary
  if (resume.personal?.fullName) parts.push(resume.personal.fullName);
  if (resume.personal?.location) parts.push(resume.personal.location);
  if (resume.summary) parts.push(resume.summary);

  // Skills
  if (Array.isArray(resume.skillsRaw)) parts.push(resume.skillsRaw.join(" "));
  if (resume.skillsCategorized) {
    Object.values(resume.skillsCategorized).forEach((cat) => {
      if (Array.isArray(cat)) parts.push(cat.join(" "));
    });
  }

  // Projects
  if (Array.isArray(resume.projects)) {
    resume.projects.forEach((p) => {
      if (p.title) parts.push(p.title);
      if (p.tech) parts.push(p.tech);
      if (p.role) parts.push(p.role);
      if (p.description) parts.push(p.description);
      if (p.keyFeatures) parts.push(p.keyFeatures);
      if (p.measurableOutcomes) parts.push(p.measurableOutcomes);
      if (p.highlights) parts.push(p.highlights);
    });
  }

  // Experience
  if (Array.isArray(resume.experience)) {
    resume.experience.forEach((e) => {
      if (e.company) parts.push(e.company);
      if (e.role) parts.push(e.role);
      if (e.description) parts.push(e.description);
      if (e.achievements) parts.push(e.achievements);
      if (e.technologies) parts.push(e.technologies);
    });
  }

  // Education
  if (Array.isArray(resume.education)) {
    resume.education.forEach((edu) => {
      if (edu.institution) parts.push(edu.institution);
      if (edu.degree) parts.push(edu.degree);
      if (edu.branch) parts.push(edu.branch);
      if (edu.academicAchievements) parts.push(edu.academicAchievements);
      if (edu.relevantCoursework) parts.push(edu.relevantCoursework);
    });
  }

  // Certifications & Achievements
  if (Array.isArray(resume.certifications)) {
    resume.certifications.forEach((c) => {
      if (c.name) parts.push(c.name);
      if (c.issuer) parts.push(c.issuer);
    });
  }

  if (Array.isArray(resume.achievements)) {
    resume.achievements.forEach((a) => {
      if (a.title) parts.push(a.title);
      if (a.description) parts.push(a.description);
    });
  }

  return parts.join(" ").toLowerCase();
}

/**
 * Evaluates the overall quality of a resume for ATS systems
 */
export function analyzeResumeQuality(resume) {
  const recommendations = [];
  const strengths = [];
  const sectionScores = {};

  const fullText = extractResumeText(resume);

  // 1. Contact Information (Max 15 pts)
  let contactScore = 0;
  if (resume.personal?.fullName?.trim()) contactScore += 3;
  if (resume.personal?.email?.trim() && resume.personal.email.includes("@")) contactScore += 3;
  if (resume.personal?.phone?.trim()) contactScore += 3;
  if (resume.personal?.location?.trim()) contactScore += 2;
  if (resume.personal?.linkedin?.trim() || resume.personal?.github?.trim()) contactScore += 4;

  sectionScores.contact = { score: contactScore, max: 15, label: "Contact Info" };
  if (contactScore >= 13) {
    strengths.push("Comprehensive contact details with LinkedIn/GitHub links.");
  } else {
    recommendations.push("Ensure full name, verified email, phone number, and a LinkedIn or GitHub link are provided.");
  }

  // 2. Professional Summary (Max 10 pts)
  let summaryScore = 0;
  const summaryLen = resume.summary?.trim().length || 0;
  if (summaryLen >= 40) summaryScore += 6;
  if (summaryLen >= 100 && summaryLen <= 450) summaryScore += 4;

  sectionScores.summary = { score: summaryScore, max: 10, label: "Summary" };
  if (summaryScore >= 8) {
    strengths.push("Concise, impactful professional summary statement.");
  } else if (summaryLen === 0) {
    recommendations.push("Add a targeted 2–3 sentence professional summary highlighting your career direction and core strengths.");
  } else {
    recommendations.push("Expand your summary to clearly highlight your core technical skills and career objective.");
  }

  // 3. Education Structure (Max 15 pts)
  let eduScore = 0;
  const eduCount = resume.education?.length || 0;
  if (eduCount >= 1) {
    eduScore += 6;
    const firstEdu = resume.education[0];
    if (firstEdu.degree?.trim()) eduScore += 3;
    if (firstEdu.institution?.trim()) eduScore += 3;
    if (firstEdu.year?.trim() || firstEdu.score?.trim()) eduScore += 3;
  }

  sectionScores.education = { score: eduScore, max: 15, label: "Education" };
  if (eduScore >= 12) {
    strengths.push("Well-structured academic credentials with degree and institution.");
  } else {
    recommendations.push("Include complete degree name, college/university, and graduation year.");
  }

  // 4. Technical Skills Organization (Max 20 pts)
  let skillsScore = 0;
  let allSkillsCount = 0;

  if (Array.isArray(resume.skillsRaw)) allSkillsCount += resume.skillsRaw.length;
  if (resume.skillsCategorized) {
    Object.values(resume.skillsCategorized).forEach((cat) => {
      if (Array.isArray(cat)) allSkillsCount += cat.length;
    });
  }

  if (allSkillsCount >= 4) skillsScore += 8;
  if (allSkillsCount >= 8) skillsScore += 6;
  if (allSkillsCount >= 12) skillsScore += 4;

  // Bonus for categorized skills
  const hasCategorized = resume.skillsCategorized && Object.values(resume.skillsCategorized).some((c) => Array.isArray(c) && c.length > 0);
  if (hasCategorized) skillsScore += 2;

  skillsScore = Math.min(20, skillsScore);
  sectionScores.skills = { score: skillsScore, max: 20, label: "Technical Skills" };

  if (skillsScore >= 16) {
    strengths.push("Strong density of categorized technical skills.");
  } else {
    recommendations.push("List at least 8–10 relevant technical skills grouped into Languages, Frameworks, and Tools.");
  }

  // 5. Projects & Action Verbs (Max 25 pts)
  let projectScore = 0;
  const projCount = resume.projects?.length || 0;

  if (projCount >= 1) projectScore += 8;
  if (projCount >= 2) projectScore += 7;

  // Check for technologies & descriptions
  const hasTech = resume.projects?.some((p) => p.tech?.trim());
  if (hasTech) projectScore += 4;

  // Check for action verbs in project texts
  const foundVerbs = ACTION_VERBS.filter((verb) => fullText.includes(verb));
  if (foundVerbs.length >= 3) projectScore += 3;
  if (foundVerbs.length >= 6) projectScore += 3;

  projectScore = Math.min(25, projectScore);
  sectionScores.projects = { score: projectScore, max: 25, label: "Projects & Impact" };

  if (projectScore >= 20) {
    strengths.push(`Rich project entries using strong action verbs (${foundVerbs.slice(0, 4).join(", ")}).`);
  } else {
    recommendations.push("Add at least 2 distinct technical projects highlighting the stack, your individual role, and outcomes.");
  }

  // 6. Experience or Fresher Academic Depth (Max 15 pts)
  let expScore = 0;
  const expCount = resume.experience?.length || 0;

  if (expCount >= 1) {
    expScore += 9;
    const hasRoleCompany = resume.experience.some((e) => e.company?.trim() && e.role?.trim());
    if (hasRoleCompany) expScore += 6;
  } else {
    // Fresher friendly: If no experience, award points if projects and certifications/achievements show depth
    const certCount = resume.certifications?.length || 0;
    const achCount = resume.achievements?.length || 0;
    if (projCount >= 2) expScore += 8;
    if (certCount >= 1 || achCount >= 1) expScore += 7;
  }

  expScore = Math.min(15, expScore);
  sectionScores.experience = { score: expScore, max: 15, label: "Experience & Depth" };

  if (expCount > 0) {
    strengths.push("Relevant internship or professional experience included.");
  } else if (expScore >= 12) {
    strengths.push("Fresher profile with solid project work and certifications.");
  } else {
    recommendations.push("Add internships or bolster project highlights to demonstrate practical technical execution.");
  }

  const qualityScore = Math.round(
    contactScore + summaryScore + eduScore + skillsScore + projectScore + expScore
  );

  return {
    qualityScore: Math.min(100, Math.max(0, qualityScore)),
    sectionScores,
    strengths,
    recommendations,
    actionVerbsFound: foundVerbs,
  };
}

/**
 * Evaluates how well a resume matches a target Job Description
 */
export function analyzeJobDescriptionMatch(resume, jobDescription) {
  if (!jobDescription || !jobDescription.trim()) {
    return {
      matchScore: null,
      matchedKeywords: [],
      missingKeywords: [],
      suggestions: ["Paste a job description to calculate your ATS match score and discover missing keywords."],
    };
  }

  const jdText = jobDescription.toLowerCase();
  const resumeText = extractResumeText(resume);

  // Extract all tech keywords mentioned in the JD
  const foundInJd = [];
  TECH_KEYWORDS_DICTIONARY.forEach((keyword) => {
    // Regex for whole word / clean match
    const regex = new RegExp(`\\b${keyword.replace(/([.*+?^=!:${}()|[\]/\\])/g, "\\$1")}\\b`, "i");
    if (regex.test(jdText)) {
      foundInJd.push(keyword);
    }
  });

  // Unique list of keywords from JD
  const targetKeywords = [...new Set(foundInJd)];

  if (targetKeywords.length === 0) {
    return {
      matchScore: 65,
      matchedKeywords: [],
      missingKeywords: [],
      suggestions: [
        "The job description did not contain recognizable technical keywords. Try including specific skills like languages, frameworks, or tools.",
      ],
    };
  }

  const matchedKeywords = [];
  const missingKeywords = [];

  targetKeywords.forEach((kw) => {
    const kwRegex = new RegExp(`\\b${kw.replace(/([.*+?^=!:${}()|[\]/\\])/g, "\\$1")}\\b`, "i");
    if (kwRegex.test(resumeText)) {
      matchedKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  });

  // Calculate Match Percentage
  const matchRatio = matchedKeywords.length / targetKeywords.length;
  const matchScore = Math.min(100, Math.round(matchRatio * 100));

  const suggestions = [];

  if (missingKeywords.length > 0) {
    suggestions.push(
      `Consider incorporating these keywords from the job description if you have relevant experience: ${missingKeywords
        .slice(0, 6)
        .join(", ")}.`
    );
  }

  if (matchScore >= 80) {
    suggestions.push("Excellent alignment! Your resume strongly mirrors the core requirements of this role.");
  } else if (matchScore >= 50) {
    suggestions.push("Moderate alignment. Tailor your project descriptions or skills list to emphasize required frameworks.");
  } else {
    suggestions.push("Low keyword alignment. Review the missing technical keywords and reflect your genuine proficiency.");
  }

  return {
    matchScore,
    matchedKeywords,
    missingKeywords,
    totalJdKeywordsCount: targetKeywords.length,
    suggestions,
  };
}
