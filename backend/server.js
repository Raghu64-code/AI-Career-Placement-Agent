import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { connectDB, isDbConnected, getDbState } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import skillsRoutes from "./routes/skillsRoutes.js";
import roadmapRoutes from "./routes/roadmapRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import { csrfProtection } from "./middleware/csrfMiddleware.js";
import { verifyTransporter } from "./services/emailService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure .env is resolved reliably whether started from root or backend/
dotenv.config({ path: path.resolve(__dirname, ".env") });
dotenv.config(); // Secondary fallback

const app = express();
const PORT = process.env.PORT || 5000;

// Security HTTP headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// CORS configuration supporting credentials (cookies & auth headers)
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:3000",
];

if (process.env.FRONTEND_URL && !allowedOrigins.includes(process.env.FRONTEND_URL)) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, server-to-server)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) {
      return callback(null, true);
    }
    return callback(new Error("CORS policy: This origin is not allowed by CareerPilot API."));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "X-Request-Id",
    "X-CareerPilot-Client",
  ],
  exposedHeaders: ["X-Request-Id"],
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

// Body parsers
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(cookieParser());
app.use(csrfProtection);

// General API rate limiter (200 requests per 15 minutes per IP)
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests from this IP address, please try again in a few minutes.",
  },
});

app.use("/api", generalLimiter);

// Health check endpoint with diagnostic database status
app.get("/api/health", (req, res) => {
  const dbConnected = isDbConnected();
  res.status(dbConnected ? 200 : 503).json({
    success: dbConnected,
    application: "CareerPilot Backend API",
    status: dbConnected ? "healthy" : "degraded",
    database: {
      status: dbConnected ? "connected" : "disconnected",
      state: getDbState(),
    },
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/skills", skillsRoutes);
app.use("/api/roadmap", roadmapRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/admin", adminRoutes);

// Error Handling Middlewares
app.use(notFound);
app.use(errorHandler);

// Connect to MongoDB before accepting incoming network requests
const dbConnected = await connectDB();
if (!dbConnected) {
  console.warn(
    `[CareerPilot Warning] Starting server in DEGRADED mode (MongoDB disconnected). Requests requiring database will return HTTP 503 until connection is established.`
  );
}

// Start server
const _server = app.listen(PORT, () => {
  console.log(`[CareerPilot] Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
  console.log(`[CareerPilot] Healthcheck ready at http://localhost:${PORT}/api/health`);

  // Verify SMTP configuration on server startup without sending emails to users
  verifyTransporter().catch((err) => {
    console.error(`[CareerPilot] SMTP verification error on startup: ${err.message}`);
  });
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error(`[Fatal Server Error] ${err.message}`);
  // In production, keep running or gracefully restart
});

export default app;
