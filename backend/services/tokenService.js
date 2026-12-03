import jwt from "jsonwebtoken";

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("JWT_SECRET must be configured in production.");
    }
    return "local-development-only-careerpilot-secret-change-before-deployment";
  }
  if (secret.length < 32) {
    throw new Error("JWT_SECRET must contain at least 32 characters.");
  }
  return secret;
};

export const generateToken = (user) =>
  jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      tokenVersion: user.tokenVersion || 0,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );

export const verifyToken = (token) => jwt.verify(token, getJwtSecret());

export const sendTokenResponse = (user, statusCode, res, message = "Success") => {
  const token = generateToken(user);
  const isProduction = process.env.NODE_ENV === "production";
  const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
    maxAge: 24 * 60 * 60 * 1000,
  };

  res.cookie("careerpilot_token", token, cookieOptions);
  return res.status(statusCode).json({
    success: true,
    message,
    // Kept for the current frontend's in-memory Bearer-token fallback.
    token,
    user: user.toSafeObject
      ? user.toSafeObject()
      : { id: user._id, name: user.name, email: user.email, role: user.role },
  });
};

export const clearTokenResponse = (res, message = "Logged out successfully") => {
  const isProduction = process.env.NODE_ENV === "production";
  res.cookie("careerpilot_token", "", {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
    expires: new Date(0),
  });
  return res.status(200).json({ success: true, message });
};
