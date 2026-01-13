const express = require("express");
const path = require("path");
const cors = require("cors");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const imageRoutes = require("./routes/image.routes");
const { loadEnv, getConfig } = require("./config/env");

// Load environment variables as early as possible
loadEnv();
const config = getConfig();

const app = express();

// CORS middleware - allow frontend to make requests
app.use(
  cors({
    origin: config.CORS_ORIGIN === "*" ? "*" : config.CORS_ORIGIN.split(","),
    credentials: true,
  })
);

// HTTP request logging middleware
app.use(morgan("combined"));

// Rate limiting middleware - protect API from abuse
const limiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  max: config.RATE_LIMIT_MAX_REQUESTS,
  message: {
    error: "Too many requests from this IP, please try again later.",
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Apply rate limiting to API routes
app.use("/api", limiter);

// Basic JSON middleware (not strictly needed for file uploads, but useful for future extensibility)
app.use(express.json());

// Mount image processing routes under /api
app.use("/api", imageRoutes);

// Simple health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Global error handler to catch multer and other errors
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // Log full error details for debugging (in production, you might want to log to a service)
  console.error("Error:", {
    message: err.message,
    code: err.code,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });

  // Multer file size limit error
  if (err && err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      error: "File too large. Maximum allowed size is 10MB.",
    });
  }

  // Multer unexpected field error
  if (err && err.code === "LIMIT_UNEXPECTED_FILE") {
    return res.status(400).json({
      error: `Invalid field name. Expected 'image' field, but received '${err.field}'.`,
    });
  }

  // Invalid file type error
  if (err && err.message === "Only image files are allowed") {
    return res.status(400).json({
      error: "Invalid file type. Only image files are allowed.",
    });
  }

  // Background removal API errors
  if (err && err.message && err.message.includes("Background removal API")) {
    return res.status(502).json({
      error: err.message,
    });
  }

  // Axios/network errors
  if (err && err.code === "ECONNABORTED") {
    return res.status(504).json({
      error: "Request timeout. The background removal service took too long to respond.",
    });
  }

  // Generic server error
  return res.status(500).json({
    error: "Internal server error",
    ...(process.env.NODE_ENV === "development" && { details: err.message }),
  });
});

module.exports = app;

