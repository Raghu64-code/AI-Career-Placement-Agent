import nodemailer from "nodemailer";
const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
/**
 * Checks if the necessary SMTP credentials are provided in process.env
 */
export const isEmailConfigured = () => {
  const user = process.env.EMAIL_USER?.trim();
  const pass = process.env.EMAIL_PASSWORD?.trim();
  return Boolean(user && pass);
};

/**
 * Creates genuine nodemailer transport using configured environment variables
 * Configures Gmail SMTP correctly using smtp.gmail.com, port 587, and secure: false (STARTTLS)
 */
export const createTransporter = () => {
  const host = process.env.EMAIL_HOST?.trim() || "smtp.gmail.com";
  const port = parseInt(process.env.EMAIL_PORT, 10) || 587;
  const isSecure = process.env.EMAIL_SECURE === "true" || port === 465;
  const user = process.env.EMAIL_USER?.trim();

  // Strip all whitespace from Google App Passwords (e.g. "abcd efgh ijkl mnop" -> "abcdefghijklmnop")
  const pass = process.env.EMAIL_PASSWORD
    ? process.env.EMAIL_PASSWORD.trim().replace(/\s+/g, "")
    : "";

  if (!user || !pass) {
    return null;
  }

  // Correct Nodemailer API: createTransport (NOT createTransporter)
  return nodemailer.createTransport({
    host,
    port,
    secure: isSecure, // false for port 587 (upgraded via STARTTLS)
    auth: {
      user,
      pass,
    },
    tls: {
      rejectUnauthorized: true,
    },
  });
};

/**
 * Verifies SMTP connection during server startup without sending test emails to users
 */
export const verifyTransporter = async () => {
  if (!isEmailConfigured()) {
    console.warn(
      "[EmailService] SMTP credentials missing in .env (EMAIL_USER / EMAIL_PASSWORD). Email dispatch will be unavailable."
    );
    return false;
  }

  const transporter = createTransporter();
  if (!transporter) return false;

  try {
    await transporter.verify();
    console.log(
      `[EmailService] SMTP transporter verified successfully. Ready to send emails via ${process.env.EMAIL_HOST || "smtp.gmail.com"} as ${process.env.EMAIL_USER}.`
    );
    return true;
  } catch (error) {
    // Log actual SMTP error internally on backend without leaking credentials to client
    console.error(`[EmailService] SMTP transporter verification failed: ${error.message}`);
    return false;
  }
};

/**
 * Resolves standard sender identity matching the authenticated Gmail account
 */
const getSender = () => {
  const user = process.env.EMAIL_USER?.trim();
  if (process.env.EMAIL_FROM && process.env.EMAIL_FROM.trim()) {
    return process.env.EMAIL_FROM.trim();
  }
  return `"CareerPilot Security" <${user}>`;
};

/**
 * Sends a genuine verification email containing a cryptographically generated 6-digit OTP
 */
export const sendVerificationEmail = async (toEmail, name, otp) => {
  const transporter = createTransporter();

  if (!transporter) {
    const errorMsg =
      "SMTP email delivery service is not configured. EMAIL_USER and EMAIL_PASSWORD are required in backend/.env.";
    console.error(`[EmailService] ${errorMsg}`);
    throw new Error(errorMsg);
  }

  const sender = getSender();

  const htmlContent = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 28px 24px; border: 1.5px solid #18251e; border-radius: 12px; background: #ffffff;">
      <div style="text-align: center; border-bottom: 2px solid #354fda; padding-bottom: 18px; margin-bottom: 22px;">
        <div style="display: inline-block; width: 44px; height: 44px; line-height: 44px; border-radius: 12px; background: #d9ff70; color: #18251e; font-weight: 800; font-size: 18px; margin-bottom: 10px; border: 1.5px solid #18251e;">CP</div>
        <h1 style="color: #18251e; font-size: 22px; margin: 0; font-weight: 700;">CareerPilot</h1>
        <p style="color: #64748b; font-size: 13px; margin: 4px 0 0;">AI-Powered Career & Placement Platform</p>
      </div>
      
      <p style="font-size: 14px; color: #1e293b;">Hello <strong>${escapeHtml(name)}</strong>,</p>
      <p style="font-size: 14px; color: #334155; line-height: 1.6;">
        Thank you for creating an account on <strong>CareerPilot</strong>. To verify your Gmail address ownership and activate your student workspace, please enter the following 6-digit verification code:
      </p>

      <div style="text-align: center; margin: 26px 0;">
        <span style="display: inline-block; padding: 14px 28px; font-size: 28px; font-weight: 800; letter-spacing: 8px; color: #18251e; background: #d9ff70; border-radius: 10px; border: 1.5px solid #18251e; box-shadow: 3px 3px 0 #18251e;">
          ${escapeHtml(otp)}
        </span>
      </div>

      <p style="font-size: 13px; color: #64748b; line-height: 1.6;">
        ⏱️ This verification code is valid for <strong>10 minutes</strong>. If you did not initiate this request, you can safely ignore this email.
      </p>

      <div style="border-top: 1px solid #e2e8f0; margin-top: 26px; padding-top: 16px; text-align: center; font-size: 11px; color: #94a3b8;">
        CareerPilot Platform • Secure Student Placement Engine
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: sender,
      to: toEmail,
      subject: "CareerPilot — Verify Your Gmail Address (OTP Code)",
      text: `Hello ${escapeHtml(name)},\n\nYour CareerPilot account verification code is: ${escapeHtml(otp)}\n\nThis code expires in 10 minutes.\n\nThank you,\nCareerPilot Team`,
      html: htmlContent,
    });

    console.log(`[EmailService] Verification OTP successfully dispatched to ${toEmail}`);
    return true;
  } catch (error) {
    console.error(`[EmailService] Failed to send verification email to ${toEmail}: ${error.message}`);
    throw error;
  }
};

/**
 * Sends a password reset email containing a time-limited reset link and verification token
 */
export const sendPasswordResetEmail = async (toEmail, name, resetUrl, resetToken) => {
  const transporter = createTransporter();

  if (!transporter) {
    const errorMsg =
      "SMTP email delivery service is not configured. EMAIL_USER and EMAIL_PASSWORD are required in backend/.env.";
    console.error(`[EmailService] ${errorMsg}`);
    throw new Error(errorMsg);
  }

  const sender = getSender();

  const htmlContent = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 28px 24px; border: 1.5px solid #18251e; border-radius: 12px; background: #ffffff;">
      <div style="text-align: center; border-bottom: 2px solid #354fda; padding-bottom: 18px; margin-bottom: 22px;">
        <div style="display: inline-block; width: 44px; height: 44px; line-height: 44px; border-radius: 12px; background: #d9ff70; color: #18251e; font-weight: 800; font-size: 18px; margin-bottom: 10px; border: 1.5px solid #18251e;">CP</div>
        <h1 style="color: #18251e; font-size: 22px; margin: 0; font-weight: 700;">CareerPilot</h1>
        <p style="color: #64748b; font-size: 13px; margin: 4px 0 0;">Password Reset Request</p>
      </div>

      <p style="font-size: 14px; color: #1e293b;">Hello <strong>${escapeHtml(name)}</strong>,</p>
      <p style="font-size: 14px; color: #334155; line-height: 1.6;">
        We received a request to reset the password for your CareerPilot account. You can reset your password using the link or verification code below:
      </p>

      <div style="text-align: center; margin: 24px 0;">
        <a href="${escapeHtml(resetUrl)}" style="display: inline-block; padding: 12px 28px; font-size: 14px; font-weight: 700; color: #ffffff; background: #354fda; border-radius: 8px; text-decoration: none; border: 1.5px solid #18251e; box-shadow: 3px 3px 0 #18251e;">
          Reset My Password
        </a>
      </div>

      ${
        resetToken
          ? `
        <div style="background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px; padding: 12px; margin: 18px 0; text-align: center;">
          <span style="font-size: 11px; color: #64748b; display: block; margin-bottom: 4px; text-transform: uppercase; font-weight: 600;">Reset Code for App</span>
          <span style="font-family: monospace; font-size: 16px; font-weight: 700; color: #0f172a; letter-spacing: 2px;">${escapeHtml(resetToken)}</span>
        </div>
      `
          : ""
      }

      <p style="font-size: 12px; color: #64748b; line-height: 1.6;">
        ⏱️ This link and code are valid for <strong>15 minutes</strong>. If you did not request a password reset, you can safely disregard this email.
      </p>

      <div style="border-top: 1px solid #e2e8f0; margin-top: 24px; padding-top: 16px; text-align: center; font-size: 11px; color: #94a3b8;">
        CareerPilot Platform • Secure Student Placement Engine
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: sender,
      to: toEmail,
      subject: "CareerPilot — Password Reset Instructions",
      text: `Hello ${escapeHtml(name)},\n\nYou requested a password reset. Please visit this link to set a new password:\n${escapeHtml(resetUrl)}\n\nReset Code: ${resetToken || "N/A"}\n\nThis link is valid for 15 minutes.\n\nCareerPilot Team`,
      html: htmlContent,
    });

    console.log(`[EmailService] Password reset link successfully dispatched to ${toEmail}`);
    return true;
  } catch (error) {
    console.error(`[EmailService] Failed to send password reset email to ${toEmail}: ${error.message}`);
    throw error;
  }
};
