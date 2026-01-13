const bgRemovalService = require("../services/bgRemoval.service");
const imageProcessService = require("../services/imageProcess.service");

/**
 * Controller to handle product image processing:
 * - Ensures a file is present
 * - Sends it to background removal service
 * - Standardizes output via Sharp
 * - Returns a downloadable JPG
 */
async function processImage(req, res) {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ error: "No image file provided" });
    }

    // Remove background via external AI API
    const bgRemovedBuffer = await bgRemovalService.removeBackground(
      req.file.buffer,
      req.file.originalname
    );

    // Standardize the image (1200x1200, centered, white background, <100KB JPG)
    const finalJpgBuffer = await imageProcessService.processToStandardJpg(
      bgRemovedBuffer
    );

    res.set({
      "Content-Type": "image/jpeg",
      "Content-Disposition": 'attachment; filename="processed.jpg"',
    });

    return res.send(finalJpgBuffer);
  } catch (err) {
    console.error("processImage error:", err);
    
    // Re-throw errors that should be handled by global error handler
    if (err.message && err.message.includes("Background removal API")) {
      throw err; // Let global error handler deal with it
    }
    
    // For other errors, return generic message
    return res.status(500).json({ 
      error: "Failed to process image",
      ...(process.env.NODE_ENV === "development" && { details: err.message }),
    });
  }
}

module.exports = {
  processImage,
};

