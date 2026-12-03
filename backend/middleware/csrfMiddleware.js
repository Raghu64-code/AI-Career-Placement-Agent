
const getAllowedOrigins = () =>
  new Set(
    [
      ...(process.env.NODE_ENV !== "production"
        ? [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:3000",
          ]
        : []),
      process.env.FRONTEND_URL,
    ].filter(Boolean)
  );

export const csrfProtection = (req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    return next();
  }

  const hasAuthCookie = Boolean(req.cookies?.careerpilot_token);

  if (!hasAuthCookie) return next();

  const origin = req.get("Origin");
  const requestedWith = req.get("X-Requested-With");

  if (
    !origin ||
    !getAllowedOrigins().has(origin) ||
    requestedWith !== "XMLHttpRequest"
  ) {
    return res.status(403).json({
      success: false,
      isCsrfBlocked: true,
      message:
        "Security validation failed. Request origin or headers are not trusted.",
    });
  }

  return next();
};
