/**
 * CareerPilot - Profile Validation & Sanitization Engine
 * Comprehensive validators for all fields, sub-documents, and career profile collections.
 */

/**
 * Trims and normalizes strings. Returns empty string if undefined/null.
 */
export const normalizeText = (val) => {
  if (val === undefined || val === null) return "";
  return String(val).trim();
};

/**
 * Validates Full Name:
 * - Must not be empty or whitespace only
 * - 2 to 70 characters
 * - Only letters, spaces, hyphens, dots, apostrophes
 */
export const validateName = (name) => {
  const trimmed = normalizeText(name);
  if (!trimmed) {
    return { valid: false, message: "Full name is required." };
  }
  if (trimmed.length < 2) {
    return { valid: false, message: "Full name must be at least 2 characters." };
  }
  if (trimmed.length > 70) {
    return { valid: false, message: "Full name cannot exceed 70 characters." };
  }
  if (!/^[\p{L}\s.'-]+$/u.test(trimmed)) {
    return { valid: false, message: "Full name can only contain letters, spaces, hyphens, and dots." };
  }
  return { valid: true, value: trimmed };
};

/**
 * Validates Email Address:
 * - Supports any valid RFC 5322 email syntax (.edu, .ac.in, .org, .com, etc.)
 * - Does NOT falsely restrict valid corporate or non-Gmail educational emails
 */
export const validateEmail = (email) => {
  const trimmed = normalizeText(email);
  if (!trimmed) {
    return { valid: false, message: "Email address is required." };
  }
  // Standard RFC compliant email regex
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return { valid: false, message: "Please enter a valid email address (e.g. student@university.edu or student@gmail.com)." };
  }
  return { valid: true, value: trimmed.toLowerCase() };
};

/**
 * Validates Phone Number:
 * - Optional
 * - Supports international country codes (+91, +1, etc.)
 * - Rejects alphabetic characters
 * - Requires 7 to 15 digits
 */
export const validatePhone = (phone) => {
  const trimmed = normalizeText(phone);
  if (!trimmed) return { valid: true, value: "" };

  const phoneRegex = /^\+?[0-9\s\-()]{7,20}$/;
  const digits = (trimmed.match(/\d/g) || []).length;

  if (!phoneRegex.test(trimmed) || digits < 7 || digits > 15) {
    return {
      valid: false,
      message: "Please enter a valid phone number (7 to 15 digits, e.g. +91 98765 43210).",
    };
  }
  return { valid: true, value: trimmed };
};

/**
 * Validates URLs (LinkedIn, GitHub, Portfolio, Demo, Credential):
 * - Optional if empty
 * - Requires valid HTTP/HTTPS protocol
 * - Must have a valid domain dot
 */
export const validateUrl = (urlStr, fieldLabel = "URL") => {
  const trimmed = normalizeText(urlStr);
  if (!trimmed) return { valid: true, value: "" };

  let toCheck = trimmed;
  // If student enters domain without protocol, allow auto-normalization
  if (!/^https?:\/\//i.test(toCheck)) {
    toCheck = `https://${toCheck}`;
  }

  try {
    const parsed = new URL(toCheck);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return { valid: false, message: `${fieldLabel} must use http:// or https:// protocol.` };
    }
    if (!parsed.hostname || !parsed.hostname.includes(".")) {
      return { valid: false, message: `Please enter a valid ${fieldLabel} with a domain (e.g. https://${fieldLabel.toLowerCase().includes("linkedin") ? "linkedin.com/in/username" : "example.com"}).` };
    }
    return { valid: true, value: toCheck };
  } catch {
    return { valid: false, message: `Please enter a valid ${fieldLabel} URL.` };
  }
};

/**
 * Validates 4-digit Year:
 * - Range: 1970 to 2040
 */
export const validateYear = (yearStr, fieldLabel = "Year") => {
  const trimmed = normalizeText(yearStr);
  if (!trimmed) return { valid: true, value: "" };

  if (!/^\d{4}$/.test(trimmed)) {
    return { valid: false, message: `${fieldLabel} must be a 4-digit year (e.g. 2026).` };
  }

  const y = parseInt(trimmed, 10);
  if (y < 1970 || y > 2040) {
    return { valid: false, message: `${fieldLabel} must be between 1970 and 2040.` };
  }
  return { valid: true, value: trimmed };
};

/**
 * Checks whether start year/date is before or equal to end year/date.
 */
export const validateDateRange = (startDateStr, endDateStr, { startLabel = "Start date", endLabel = "End date" } = {}) => {
  const start = normalizeText(startDateStr);
  const end = normalizeText(endDateStr);

  if (!start || !end) return { valid: true };
  if (/present|current|ongoing/i.test(end)) return { valid: true };

  // Year comparison
  const startYearMatch = start.match(/\b(19\d\d|20\d\d)\b/);
  const endYearMatch = end.match(/\b(19\d\d|20\d\d)\b/);

  if (startYearMatch && endYearMatch) {
    const startY = parseInt(startYearMatch[1], 10);
    const endY = parseInt(endYearMatch[1], 10);

    if (startY > endY) {
      return {
        valid: false,
        message: `${startLabel} (${startY}) cannot be later than ${endLabel} (${endY}).`,
      };
    }

    // If same year and formatted with months YYYY-MM
    const sm = start.match(/\b\d{4}-(\d{1,2})\b/);
    const em = end.match(/\b\d{4}-(\d{1,2})\b/);
    if (startY === endY && sm && em) {
      const sMonth = parseInt(sm[1], 10);
      const eMonth = parseInt(em[1], 10);
      if (sMonth > eMonth) {
        return {
          valid: false,
          message: `${startLabel} cannot be later than ${endLabel}.`,
        };
      }
    }
  }

  return { valid: true };
};

/**
 * Validates CGPA or Percentage:
 * - CGPA: 0.0 to 10.0 (or out of 4)
 * - Percentage: 0% to 100%
 * - Rejects negative or impossible numbers (>100)
 */
export const validateAcademicScore = (scoreStr) => {
  const trimmed = normalizeText(scoreStr);
  if (!trimmed) return { valid: true, value: "" };

  // Percentage match: e.g. "85%" or "85.5%"
  const percentMatch = trimmed.match(/^([0-9]+(?:\.[0-9]+)?)\s*%$/);
  if (percentMatch) {
    const val = parseFloat(percentMatch[1]);
    if (val < 0 || val > 100) {
      return { valid: false, message: "Percentage must be between 0% and 100%." };
    }
    return { valid: true, value: `${val}%` };
  }

  // Fraction format: e.g. "8.5/10" or "3.8/4"
  const fractionMatch = trimmed.match(/^([0-9]+(?:\.[0-9]+)?)\s*\/\s*(10|4|100)$/i);
  if (fractionMatch) {
    const val = parseFloat(fractionMatch[1]);
    const max = parseFloat(fractionMatch[2]);
    if (val < 0 || val > max) {
      return { valid: false, message: `Score must be between 0 and ${max}.` };
    }
    return { valid: true, value: `${val}/${max}` };
  }

  // Plain numeric string
  const num = parseFloat(trimmed);
  if (isNaN(num)) {
    return { valid: false, message: "Please enter a valid numeric score (e.g. 8.5/10 or 85%)." };
  }
  if (num < 0) {
    return { valid: false, message: "Academic score cannot be negative." };
  }
  if (num > 100) {
    return { valid: false, message: "Score exceeds 100%. Please verify the value." };
  }

  return { valid: true, value: trimmed };
};

/**
 * Validates an Education Modal entry
 */
export const validateEducationForm = (form) => {
  const errors = {};

  const inst = normalizeText(form.institution);
  if (!inst) {
    errors.institution = "Institution or college name is required.";
  } else if (inst.length < 2) {
    errors.institution = "Institution name must be at least 2 characters.";
  } else if (inst.length > 120) {
    errors.institution = "Institution name cannot exceed 120 characters.";
  }

  const deg = normalizeText(form.degree);
  if (!deg) {
    errors.degree = "Degree or qualification is required.";
  } else if (deg.length < 2) {
    errors.degree = "Degree must be at least 2 characters.";
  } else if (deg.length > 100) {
    errors.degree = "Degree cannot exceed 100 characters.";
  }

  if (form.startYear) {
    const v = validateYear(form.startYear, "Start year");
    if (!v.valid) errors.startYear = v.message;
  }

  if (form.graduationYear) {
    const v = validateYear(form.graduationYear, "Graduation year");
    if (!v.valid) errors.graduationYear = v.message;
  }

  if (!errors.startYear && !errors.graduationYear && form.startYear && form.graduationYear) {
    const range = validateDateRange(form.startYear, form.graduationYear, {
      startLabel: "Start year",
      endLabel: "Graduation year",
    });
    if (!range.valid) errors.graduationYear = range.message;
  }

  if (form.score) {
    const v = validateAcademicScore(form.score);
    if (!v.valid) errors.score = v.message;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Validates a Project Modal entry
 */
export const validateProjectForm = (form) => {
  const errors = {};

  const title = normalizeText(form.title);
  if (!title) {
    errors.title = "Project title is required.";
  } else if (title.length < 2) {
    errors.title = "Project title must be at least 2 characters.";
  } else if (title.length > 100) {
    errors.title = "Project title cannot exceed 100 characters.";
  }

  const desc = normalizeText(form.description);
  if (!desc) {
    errors.description = "Project description is required.";
  } else if (desc.length < 10) {
    errors.description = "Please provide at least 10 characters describing what you built.";
  } else if (desc.length > 1500) {
    errors.description = "Project description cannot exceed 1500 characters.";
  }

  if (form.githubUrl) {
    const v = validateUrl(form.githubUrl, "GitHub repository URL");
    if (!v.valid) errors.githubUrl = v.message;
  }

  if (form.liveUrl) {
    const v = validateUrl(form.liveUrl, "Live demo URL");
    if (!v.valid) errors.liveUrl = v.message;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Validates a Work Experience Modal entry
 */
export const validateExperienceForm = (form) => {
  const errors = {};

  const org = normalizeText(form.organization);
  if (!org) {
    errors.organization = "Company or organization name is required.";
  } else if (org.length < 2) {
    errors.organization = "Organization name must be at least 2 characters.";
  } else if (org.length > 100) {
    errors.organization = "Organization name cannot exceed 100 characters.";
  }

  const title = normalizeText(form.title);
  if (!title) {
    errors.title = "Job or internship title is required.";
  } else if (title.length < 2) {
    errors.title = "Title must be at least 2 characters.";
  } else if (title.length > 100) {
    errors.title = "Title cannot exceed 100 characters.";
  }

  if (form.startDate && form.endDate) {
    const range = validateDateRange(form.startDate, form.endDate, {
      startLabel: "Start date",
      endLabel: "End date",
    });
    if (!range.valid) errors.endDate = range.message;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Validates a Certification Modal entry
 */
export const validateCertificationForm = (form) => {
  const errors = {};

  const name = normalizeText(form.name);
  if (!name) {
    errors.name = "Certification name is required.";
  } else if (name.length < 2) {
    errors.name = "Certification name must be at least 2 characters.";
  } else if (name.length > 120) {
    errors.name = "Certification name cannot exceed 120 characters.";
  }

  const issuer = normalizeText(form.issuer);
  if (!issuer) {
    errors.issuer = "Issuing organization is required.";
  } else if (issuer.length < 2) {
    errors.issuer = "Issuer must be at least 2 characters.";
  } else if (issuer.length > 100) {
    errors.issuer = "Issuer cannot exceed 100 characters.";
  }

  if (form.credentialUrl) {
    const v = validateUrl(form.credentialUrl, "Credential URL");
    if (!v.valid) errors.credentialUrl = v.message;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Validates an Achievement Modal entry
 */
export const validateAchievementForm = (form) => {
  const errors = {};

  const title = normalizeText(form.title);
  if (!title) {
    errors.title = "Achievement title is required.";
  } else if (title.length < 2) {
    errors.title = "Achievement title must be at least 2 characters.";
  } else if (title.length > 150) {
    errors.title = "Achievement title cannot exceed 150 characters.";
  }

  if (form.year) {
    const v = validateYear(form.year, "Achievement year");
    if (!v.valid) errors.year = v.message;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Performs full validation across the entire Master Student Profile before saving.
 * Returns: { valid: boolean, errors: Object, firstErrorSection: string|null }
 */
export const validateFullProfile = (profile) => {
  const errors = {};
  let firstErrorSection = null;

  // 1. Personal Information Section
  const nameVal = validateName(profile.name);
  if (!nameVal.valid) {
    errors.name = nameVal.message;
    if (!firstErrorSection) firstErrorSection = "personal";
  }

  const emailVal = validateEmail(profile.email);
  if (!emailVal.valid) {
    errors.email = emailVal.message;
    if (!firstErrorSection) firstErrorSection = "personal";
  }

  if (profile.phone) {
    const phoneVal = validatePhone(profile.phone);
    if (!phoneVal.valid) {
      errors.phone = phoneVal.message;
      if (!firstErrorSection) firstErrorSection = "personal";
    }
  }

  if (profile.linkedin) {
    const liVal = validateUrl(profile.linkedin, "LinkedIn profile");
    if (!liVal.valid) {
      errors.linkedin = liVal.message;
      if (!firstErrorSection) firstErrorSection = "personal";
    }
  }

  if (profile.github) {
    const ghVal = validateUrl(profile.github, "GitHub profile");
    if (!ghVal.valid) {
      errors.github = ghVal.message;
      if (!firstErrorSection) firstErrorSection = "personal";
    }
  }

  if (profile.portfolio) {
    const pfVal = validateUrl(profile.portfolio, "Portfolio");
    if (!pfVal.valid) {
      errors.portfolio = pfVal.message;
      if (!firstErrorSection) firstErrorSection = "personal";
    }
  }

  // 2. Career Target Section
  if (!normalizeText(profile.targetRole)) {
    errors.targetRole = "Please select or specify your target career role.";
    if (!firstErrorSection) firstErrorSection = "career";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    firstErrorSection,
  };
};
