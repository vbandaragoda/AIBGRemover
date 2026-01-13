const express = require("express");
const multer = require("multer");
const imageController = require("../controllers/image.controller");

const router = express.Router();

// Configure Multer for in-memory storage with a 10MB file size limit
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB in bytes
  },
  fileFilter: (req, file, cb) => {
    // Validate that the uploaded file is an image based on mimetype
    if (!file.mimetype || !file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed"));
    }
    cb(null, true);
  },
});

// POST /api/process-image
router.post(
  "/process-image",
  upload.single("image"),
  imageController.processImage
);

module.exports = router;

