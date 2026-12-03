import { verifyToken } from "../services/tokenService.js";
import { User } from "../models/User.js";

export const protect = async (req, res, next) => {
  let token = null;

  // 1. Try reading token from HttpOnly cookie
  if (req.cookies && req.cookies.careerpilot_token) {
    token = req.cookies.careerpilot_token;
  }
  // 2. Fallback to Authorization header Bearer token
  else if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authentication required. Please log in to access this resource.",
    });
  }

  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id).select("+isActive +isEmailVerified +tokenVersion");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Session invalid. User account no longer exists.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated. Please contact support.",
      });
    }

    // Verify token version (immediate session revocation on logout or password change)
    if (
      decoded.tokenVersion !== undefined &&
      user.tokenVersion !== undefined &&
      decoded.tokenVersion !== user.tokenVersion
    ) {
      return res.status(401).json({
        success: false,
        isRevoked: true,
        message: "Session expired or revoked. Please log in again.",
      });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        isUnverified: true,
        message: "Please verify your Gmail address to access your CareerPilot workspace.",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error(`[AuthMiddleware] Token verification failed: ${error.message}`);
    return res.status(401).json({
      success: false,
      message: "Session expired or invalid. Please log in again.",
    });
  }
};
