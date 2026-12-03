// Validation utilities for genuine Gmail registration and password policies

export const isValidGmail = (email) => {
  if (!email || typeof email !== "string") return false;
  const trimmed = email.trim().toLowerCase();
  // Strictly enforce standard characters and ending with @gmail.com
  return /^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(trimmed);
};

export const normalizeEmail = (email) => {
  if (!email || typeof email !== "string") return "";
  return email.trim().toLowerCase();
};

export const isValidPassword = (password) => {
  if (!password || typeof password !== "string") return false;
  // Minimum 8 characters, at least one letter and at least one number
  if (password.length < 8) return false;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  return hasLetter && hasNumber;
};
