const sharp = require("sharp");

/**
 * Resize an image to a square 1200x1200 canvas, centering the subject.
 * Uses "contain" to preserve aspect ratio and fills background with white.
 * Flattens any transparency to ensure white background.
 */
async function resizeToSquare(buffer, size = 1200) {
  return sharp(buffer)
    .flatten({ background: { r: 255, g: 255, b: 255 } }) // Flatten transparency to white first
    .resize(size, size, {
      fit: "contain",
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    })
    .toBuffer({ resolveWithObject: true });
}

/**
 * Compress a Sharp pipeline output to JPEG under a target size, lowering quality adaptively.
 * Stops at minimumQuality (defaults 50).
 * Ensures white background by flattening any transparency before JPEG conversion.
 */
async function compressJpegUnderLimit(buffer, targetBytes = 100 * 1024, initialQuality = 90, minimumQuality = 50, step = 5) {
  let quality = initialQuality;
  let output = null;

  while (quality >= minimumQuality) {
    output = await sharp(buffer)
      .flatten({ background: { r: 255, g: 255, b: 255 } }) // Ensure white background for any transparency
      .jpeg({ quality, chromaSubsampling: "4:4:4" })
      .toBuffer();

    if (output.length < targetBytes) {
      return output;
    }

    quality -= step;
  }

  // Return the lowest-quality attempt if none met the target
  return output;
}

module.exports = {
  resizeToSquare,
  compressJpegUnderLimit,
};

