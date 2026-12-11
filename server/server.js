require("dotenv").config();

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const pool = require("./config/db");

const app = express();
const PORT = process.env.PORT || 4000;
const userRoutes = require("./routes/userRoutes");
const profileRoutes = require("./routes/profileRoutes");
const jobApplicationRoutes = require("./routes/jobApplicationRoutes");
const resumeRoutes = require("./routes/resumeRoutes");
const interviewRoutes = require("./routes/interviewRoutes");
const portfolioRoutes = require("./routes/portfolioRoutes");
const jobSearchRoutes = require("./routes/jobSearchRoutes");

// Configure allowed origins for CORS
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "http://127.0.0.1:5173",
];

if (process.env.FRONTEND_URL) {
  process.env.FRONTEND_URL.split(",")
    .map((url) => url.trim().replace(/\/+$/, ""))
    .filter(Boolean)
    .forEach((url) => {
      if (!allowedOrigins.includes(url)) {
        allowedOrigins.push(url);
      }
    });
}

// CORS middleware supporting production frontend URL and local dev origins
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);
      const normalizedOrigin = origin.replace(/\/+$/, "");
      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }
      return callback(
        new Error(`CORS policy does not allow access from origin: ${origin}`)
      );
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

const routes = {
  userRoutes,
  profileRoutes,
  jobApplicationRoutes,
  resumeRoutes,
  interviewRoutes,
  portfolioRoutes,
  jobSearchRoutes,
};

for (const [name, route] of Object.entries(routes)) {
 console.log(
  `[ROUTE CHECK] ${name}:`,
  typeof route,
  "| keys:",
  Object.keys(route || {}),
  "| default:",
  typeof route?.default,
  "| default.use:",
  typeof route?.default?.use
);
}

app.use("/api/users", userRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/job-applications", jobApplicationRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/interviews", interviewRoutes);
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/jobs", jobSearchRoutes);
app.get("/", (req, res) => {
  res.send("Welcome to CareerCraft PK Backend!");
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "CareerCraft PK backend is healthy",
  });
});

app.get("/api/db-test", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW() AS current_time");

    res.json({
      success: true,
      message: "PostgreSQL connected successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Database test failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// Centralized error handling middleware
app.use((err, req, res, next) => {
  // Handle Multer upload errors
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: "Resume file size cannot exceed 5 MB.",
      });
    }

    if (err.code === "LIMIT_FILE_COUNT") {
      return res.status(400).json({
        success: false,
        message: "Only one resume file can be uploaded at a time.",
      });
    }

    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({
        success: false,
        message: `Unexpected file field "${err.field || "unknown"}". Please use the "resume" field.`,
      });
    }

    return res.status(400).json({
      success: false,
      message: err.message || "File upload error.",
    });
  }

  // Handle custom file filter errors
  if (err.code === "INVALID_FILE_TYPE" || err.message?.includes("PDF and DOCX")) {
    return res.status(400).json({
      success: false,
      message: err.message || "Only PDF and DOCX resume files are allowed.",
    });
  }

  // Generic application error handler (safe error output)
  console.error("Unhandled error:", err.message);
  const status = err.status || err.statusCode || 500;
  return res.status(status).json({
    success: false,
    message: status === 500 ? "Internal server error." : err.message,
  });
});

app.listen(PORT, () => {
  console.log(`CareerCraft PK server is running on port ${PORT}`);
});
