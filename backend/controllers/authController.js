import crypto from "crypto";
import { User } from "../models/User.js";
import { Profile } from "../models/Profile.js";
import { Skills } from "../models/Skills.js";
import { RoadmapProgress } from "../models/RoadmapProgress.js";
import { Resume } from "../models/Resume.js";
import { isValidGmail, isValidPassword, normalizeEmail } from "../utils/validators.js";
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
  isEmailConfigured,
} from "../services/emailService.js";
import { sendTokenResponse, clearTokenResponse, verifyToken } from "../services/tokenService.js";
import { isDbConnected, getDbState, connectDB } from "../config/db.js";

// Helper to hash an OTP using SHA-256
const hashSecret = (secret) => {
  return crypto.createHash("sha256").update(String(secret)).digest("hex");
};

/**
 * @route   POST /api/auth/register
 * @desc    Register a new student with genuine Gmail address and dispatch verification OTP
 * @access  Public
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    // 1. Validate inputs
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: "Full name is required." });
    }

    const cleanEmail = normalizeEmail(email);
    if (!isValidGmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Registration requires a valid personal Gmail address ending in @gmail.com.",
      });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long and contain both letters and numbers.",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: "Password and Confirm Password do not match." });
    }

    // 2. Check for duplicate account
    let existingUser = await User.findOne({ email: cleanEmail }).select("+isEmailVerified");
    if (existingUser && existingUser.isEmailVerified) {
      return res.status(409).json({
        success: false,
        message: "An active verified account with this Gmail address already exists. Please log in.",
      });
    }

    // 3. Generate secure 6-digit OTP
    const rawOtp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = hashSecret(rawOtp);
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

    let user;
    if (existingUser && !existingUser.isEmailVerified) {
      // Update existing unverified account with new password and new OTP
      existingUser.name = name.trim();
      existingUser.password = password; // Will be hashed by pre-save
      existingUser.otpHash = otpHash;
      existingUser.otpExpiresAt = otpExpiresAt;
      existingUser.otpAttempts = 0;
      existingUser.otpLastSentAt = new Date();
      await existingUser.save();
      user = existingUser;
    } else {
      // Create new unverified student account (role is strictly 'student')
      user = await User.create({
        name: name.trim(),
        email: cleanEmail,
        password,
        role: "student",
        isEmailVerified: false,
        otpHash,
        otpExpiresAt,
        otpAttempts: 0,
        otpLastSentAt: new Date(),
      });
    }

    // 4. Send actual verification email via configured SMTP
    if (!isEmailConfigured()) {
      console.warn(`[Auth] SMTP credentials missing in .env. Cannot dispatch verification code to ${cleanEmail}.`);
      return res.status(503).json({
        success: false,
        emailConfigError: true,
        message:
          "Email verification service is currently unconfigured on the server. Please contact administrator.",
      });
    }

    try {
      await sendVerificationEmail(cleanEmail, user.name, rawOtp);
    } catch (emailError) {
      console.error(`[Auth] Failed to deliver verification email to ${cleanEmail}:`, emailError.message);
      return res.status(502).json({
        success: false,
        emailDeliveryError: true,
        message:
          "Failed to dispatch verification email to your Gmail address. Please verify your address or try again in a few moments.",
      });
    }

    return res.status(201).json({
      success: true,
      message: `A 6-digit verification code has been dispatched to ${cleanEmail}. Please enter it to verify your account.`,
      email: cleanEmail,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/verify-email
 * @desc    Verify Gmail ownership using 6-digit OTP and activate account
 * @access  Public
 */
export const verifyEmail = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ success: false, message: "Gmail address and verification code are required." });
    }

    const cleanEmail = normalizeEmail(email);
    const user = await User.findOne({ email: cleanEmail }).select(
      "+otpHash +otpExpiresAt +otpAttempts +isEmailVerified +isActive"
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "Account not found for this Gmail address." });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({ success: false, message: "Account is already verified. Please log in." });
    }

    // Attempt rate limiting (maximum 5 attempts)
    if (user.otpAttempts >= 5) {
      return res.status(429).json({
        success: false,
        message: "Maximum verification attempts exceeded. Please request a new verification code.",
      });
    }

    // Check expiration
    if (!user.otpExpiresAt || user.otpExpiresAt < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Verification code has expired. Please request a new code.",
      });
    }

    // Verify OTP hash
    const inputHash = hashSecret(otp.toString().trim());
    if (inputHash !== user.otpHash) {
      user.otpAttempts += 1;
      await user.save();
      return res.status(400).json({
        success: false,
        message: `Invalid verification code. ${5 - user.otpAttempts} attempts remaining.`,
      });
    }

    // Mark verified and clear OTP
    user.isEmailVerified = true;
    user.otpHash = undefined;
    user.otpExpiresAt = undefined;
    user.otpAttempts = 0;
    await user.save();

    // Initialize user-isolated documents if they don't already exist
    await Profile.findOneAndUpdate(
      { user: user._id },
      { $setOnInsert: { user: user._id, targetRole: "" } },
      { upsert: true, new: true }
    );

    await Skills.findOneAndUpdate(
      { user: user._id },
      { $setOnInsert: { user: user._id, skills: [] } },
      { upsert: true, new: true }
    );

    await RoadmapProgress.findOneAndUpdate(
      { user: user._id },
      { $setOnInsert: { user: user._id, targetRole: "", completedTasks: [], customTasks: [] } },
      { upsert: true, new: true }
    );

    await Resume.findOneAndUpdate(
      { user: user._id },
      {
        $setOnInsert: {
          user: user._id,
          personal: { fullName: user.name, email: user.email },
          education: [],
          experience: [],
          projects: [],
          certifications: [],
          achievements: [],
        },
      },
      { upsert: true, new: true }
    );

    // Auto-login upon successful verification
    return sendTokenResponse(user, 200, res, "Gmail address verified successfully! Welcome to CareerPilot.");
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/resend-verification
 * @desc    Resend a new 6-digit verification code with 60s cooldown
 * @access  Public
 */
export const resendVerification = async (req, res, next) => {
  try {
    const { email } = req.body;
    const cleanEmail = normalizeEmail(email);

    if (!cleanEmail) {
      return res.status(400).json({ success: false, message: "Gmail address is required." });
    }

    const user = await User.findOne({ email: cleanEmail }).select("+otpLastSentAt +isEmailVerified");
    if (!user) {
      return res.status(404).json({ success: false, message: "No account registered with this Gmail address." });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({ success: false, message: "This account is already verified. Please log in." });
    }

    // Cooldown check (60 seconds)
    if (user.otpLastSentAt) {
      const secondsSinceLast = Math.floor((Date.now() - new Date(user.otpLastSentAt).getTime()) / 1000);
      if (secondsSinceLast < 60) {
        return res.status(429).json({
          success: false,
          message: `Please wait ${60 - secondsSinceLast} seconds before requesting another code.`,
        });
      }
    }

    const rawOtp = crypto.randomInt(100000, 1000000).toString();
    user.otpHash = hashSecret(rawOtp);
    user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    user.otpAttempts = 0;
    user.otpLastSentAt = new Date();
    await user.save();

    if (!isEmailConfigured()) {
      console.warn(`[Auth] SMTP credentials missing in .env. Cannot resend verification code to ${cleanEmail}.`);
      return res.status(503).json({
        success: false,
        emailConfigError: true,
        message:
          "Email verification service is currently unconfigured on the server. Please contact administrator.",
      });
    }

    try {
      await sendVerificationEmail(cleanEmail, user.name, rawOtp);
    } catch (emailError) {
      console.error(`[Auth] Failed to resend verification email to ${cleanEmail}:`, emailError.message);
      return res.status(502).json({
        success: false,
        emailDeliveryError: true,
        message:
          "Failed to dispatch new verification code. Please try again in a few moments.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `A fresh verification code has been dispatched to ${cleanEmail}.`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate student/admin & issue JWT in HttpOnly cookie
 * @access  Public
 */
export const login = async (req, res, next) => {
  const reqId = req.headers["x-request-id"] || `req_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  res.setHeader("X-Request-Id", reqId);
  const startTime = Date.now();

  try {
    const { email, password } = req.body;

    if (!email || !password) {
      console.warn(`[Auth][${reqId}] Login rejected: Missing email or password`);
      return res.status(400).json({ success: false, message: "Gmail address and password are required." });
    }

    const cleanEmail = normalizeEmail(email);
    const maskedEmail = cleanEmail.replace(/(.{2})(.*)(@.*)/, "$1***$3");
    console.log(`[Auth][${reqId}] Login request received for: ${maskedEmail}`);

    // Verify database connectivity before querying to prevent indefinite buffer hangs
    if (!isDbConnected()) {
      console.warn(`[Auth][${reqId}] Database state is '${getDbState()}'. Attempting rapid reconnection...`);
      const reconnected = await connectDB();
      if (!reconnected && !isDbConnected()) {
        console.error(`[Auth][${reqId}] Database unavailable during login attempt for ${maskedEmail}`);
        return res.status(503).json({
          success: false,
          isDbUnavailable: true,
          message:
            "Database service is temporarily unavailable. If connecting from a campus or institutional network, verify that port 27017 / DNS SRV is not restricted by the firewall.",
        });
      }
    }

    const dbStart = Date.now();
    console.log(`[Auth][${reqId}] MongoDB user lookup started...`);
    const user = await User.findOne({ email: cleanEmail }).select("+password +isEmailVerified +isActive +tokenVersion");
    const dbDuration = Date.now() - dbStart;
    console.log(`[Auth][${reqId}] MongoDB lookup completed in ${dbDuration}ms. User found: ${Boolean(user)}`);

    if (!user) {
      console.warn(`[Auth][${reqId}] Login rejected: No account found for ${maskedEmail} (${Date.now() - startTime}ms)`);
      return res.status(401).json({ success: false, message: "Invalid Gmail address or password." });
    }

    const bcryptStart = Date.now();
    const isMatch = await user.comparePassword(password);
    const bcryptDuration = Date.now() - bcryptStart;
    console.log(`[Auth][${reqId}] Password verification completed in ${bcryptDuration}ms. Match: ${isMatch}`);

    if (!isMatch) {
      console.warn(`[Auth][${reqId}] Login rejected: Password mismatch for ${maskedEmail} (${Date.now() - startTime}ms)`);
      return res.status(401).json({ success: false, message: "Invalid Gmail address or password." });
    }

    if (!user.isActive) {
      console.warn(`[Auth][${reqId}] Login rejected: Account inactive for ${maskedEmail}`);
      return res.status(403).json({
        success: false,
        message: "Your account is currently inactive. Please contact support.",
      });
    }

    if (!user.isEmailVerified) {
      console.warn(`[Auth][${reqId}] Login rejected: Email unverified for ${maskedEmail}`);
      return res.status(403).json({
        success: false,
        isUnverified: true,
        email: user.email,
        message: "Your Gmail address has not been verified yet. Please enter the verification code.",
      });
    }

    const totalDuration = Date.now() - startTime;
    console.log(`[Auth][${reqId}] Login successful for ${maskedEmail}. Dispatched in ${totalDuration}ms total.`);
    return sendTokenResponse(user, 200, res, "Logged in successfully.");
  } catch (error) {
    const errorDuration = Date.now() - startTime;
    console.error(`[Auth][${reqId}] Unexpected login failure after ${errorDuration}ms: ${error.message}`);

    // If query timed out or failed due to Mongoose connection
    if (error.name === "MongooseServerSelectionError" || error.message.includes("buffering timed out")) {
      return res.status(503).json({
        success: false,
        isDbUnavailable: true,
        message:
          "Database connection timed out. If you are on an institutional or college network, DNS SRV or port 27017 may be blocked by the network firewall.",
      });
    }

    next(error);
  }
};

/**
 * @route   POST /api/auth/logout
 * @desc    Clear authentication cookie, revoke server-side session & token
 * @access  Public
 */
export const logout = async (req, res) => {
  try {
    let token = null;
    if (req.cookies && req.cookies.careerpilot_token) {
      token = req.cookies.careerpilot_token;
    } else if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (token) {
      try {
        const decoded = verifyToken(token);
        if (decoded?.id) {
          const user = await User.findById(decoded.id);
          if (user) {
            user.tokenVersion = (user.tokenVersion || 0) + 1;
            await user.save();
          }
        }
      } catch {
        // Token could already be expired or invalid
      }
    }
  } catch (err) {
    console.warn("[Auth] Logout session revocation warning:", err.message);
  }

  return clearTokenResponse(res, "You have been logged out successfully.");
};

/**
 * @route   GET /api/auth/me
 * @desc    Restore session & return authenticated user data
 * @access  Private
 */
export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
  });
};

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Generate password reset token & email reset link
 * @access  Public
 */
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const cleanEmail = normalizeEmail(email);

    if (!cleanEmail) {
      return res.status(400).json({ success: false, message: "Gmail address is required." });
    }

    const user = await User.findOne({ email: cleanEmail });

    // Always return uniform message to prevent email enumeration attacks
    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If an account with that Gmail address exists, a password reset link has been dispatched.",
      });
    }

    // Generate random 32-byte token
    const rawResetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordTokenHash = hashSecret(rawResetToken);
    user.resetPasswordExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins
    await user.save();

    const frontendBase = process.env.FRONTEND_URL || "http://localhost:5173";
    const resetUrl = `${frontendBase}/?resetToken=${rawResetToken}&email=${encodeURIComponent(cleanEmail)}`;

    if (!isEmailConfigured()) {
      console.warn(`[Auth] SMTP credentials missing in .env. Cannot send password reset email to ${cleanEmail}.`);
      return res.status(503).json({
        success: false,
        emailConfigError: true,
        message: "Email service is currently unconfigured on the server. Please contact administrator.",
      });
    }

    try {
      await sendPasswordResetEmail(cleanEmail, user.name, resetUrl, rawResetToken);
    } catch (emailErr) {
      console.error(`[Auth] Failed to send password reset email:`, emailErr.message);
      return res.status(502).json({
        success: false,
        emailDeliveryError: true,
        message:
          "Unable to dispatch password reset email at this time. Please try again in a few moments.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "If an account with that Gmail address exists, a password reset link has been dispatched.",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/reset-password
 * @desc    Reset password using valid reset token
 * @access  Public
 */
export const resetPassword = async (req, res, next) => {
  try {
    const { email, token, newPassword, confirmPassword } = req.body;

    if (!email || !token || !newPassword) {
      return res.status(400).json({ success: false, message: "Email, reset token, and new password are required." });
    }

    if (!isValidPassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters long and contain both letters and numbers.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: "New password and Confirm Password do not match." });
    }

    const cleanEmail = normalizeEmail(email);
    const user = await User.findOne({ email: cleanEmail }).select(
      "+resetPasswordTokenHash +resetPasswordExpiresAt"
    );

    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid or expired password reset link." });
    }

    if (!user.resetPasswordExpiresAt || user.resetPasswordExpiresAt < new Date()) {
      return res.status(400).json({ success: false, message: "Password reset link has expired. Please request a new one." });
    }

    const inputHash = hashSecret(token);
    if (inputHash !== user.resetPasswordTokenHash) {
      return res.status(400).json({ success: false, message: "Invalid or consumed password reset link." });
    }

    // Set new password (hashed by pre-save hook) and increment tokenVersion to invalidate existing sessions
    user.password = newPassword;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpiresAt = undefined;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. You can now log in with your new password.",
    });
  } catch (error) {
    next(error);
  }
};
