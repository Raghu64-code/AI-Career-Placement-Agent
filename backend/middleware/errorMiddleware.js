export const notFound = (req, res, next) => {
  const error = new Error(`Resource not found - ${req.path}`);
  res.status(404);
  next(error);
};

export const errorHandler = (err, req, res, _next) => {
  const statusCode = res.statusCode >= 400 ? res.statusCode : 500;
  const isProduction = process.env.NODE_ENV === "production";

  console.error(
    `[API Error] [${req.method}] ${req.path} - Status: ${statusCode} - ${err.message}`
  );

  res.status(statusCode).json({
    success: false,
    message:
      isProduction && statusCode >= 500
        ? "An unexpected internal server error occurred."
        : err.message || "An unexpected internal server error occurred.",
    ...(isProduction ? {} : { stack: err.stack }),
  });
};
