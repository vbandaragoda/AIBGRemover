const express = require("express");
const path = require("path");
const imageRoutes = require("./routes/image.routes");
const { loadEnv } = require("./config/env");

// Load environment variables as early as possible
loadEnv();

const app = express();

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
  console.error(err);

  // Handle Multer file size limit errors
  if (err && err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      error: "File too large. Maximum allowed size is 10MB.",
    });
  }

  return res.status(500).json({
    error: "Internal server error",
  });
});

module.exports = app;

