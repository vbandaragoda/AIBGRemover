const path = require("path");
const dotenv = require("dotenv");

let cachedConfig = null;

// Load environment variables from backend/.env
function loadEnv() {
  const envPath = path.resolve(__dirname, "..", "..", ".env");
  dotenv.config({ path: envPath });
}

function getConfig() {
  if (cachedConfig) return cachedConfig;

  cachedConfig = {
    PORT: process.env.PORT || 4000,
    BG_API_URL: process.env.BG_API_URL,
    BG_API_KEY: process.env.BG_API_KEY,
    // CORS: Allow frontend origin (default to allow all in dev, set specific origin in production)
    CORS_ORIGIN: process.env.CORS_ORIGIN || "*",
    // Rate limiting: requests per window (default: 10 requests per 15 minutes)
    RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "900000", 10), // 15 minutes
    RATE_LIMIT_MAX_REQUESTS: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || "10", 10),
  };

  return cachedConfig;
}

module.exports = {
  loadEnv,
  getConfig,
};

