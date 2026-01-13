const axios = require("axios");
const FormData = require("form-data");
const { getConfig } = require("../config/env");

/**
 * Calls external AI background removal API.
 * Assumes the API returns a transparent PNG buffer.
 */
async function removeBackground(fileBuffer, filename = "upload.png") {
  const config = getConfig();

  if (!config.BG_API_URL || !config.BG_API_KEY) {
    throw new Error("Background removal API is not configured");
  }

  const form = new FormData();
  // remove.bg expects the multipart field name to be "image_file"
  form.append("image_file", fileBuffer, {
    filename,
    contentType: "application/octet-stream",
  });
  // Optional but recommended parameters for remove.bg
  form.append("size", "auto");
  form.append("format", "png");

  const headers = {
    ...form.getHeaders(),
    "X-Api-Key": config.BG_API_KEY,
  };

  try {
    const response = await axios.post(config.BG_API_URL, form, {
      headers,
      responseType: "arraybuffer",
      timeout: 30000,
    });

    return Buffer.from(response.data);
  } catch (err) {
    // Log details for debugging and rethrow a cleaner error
    if (err.response) {
      console.error(
        "Background removal API error:",
        err.response.status,
        err.response.data?.toString?.() || err.response.data
      );
    } else {
      console.error("Background removal API error (no response):", err.message);
    }
    const errorMessage = err.response
      ? `Background removal API request failed: ${err.response.status} ${err.response.data?.toString?.() || "Unknown error"}`
      : `Background removal API request failed: ${err.message}`;
    throw new Error(errorMessage);
  }
}

module.exports = {
  removeBackground,
};

