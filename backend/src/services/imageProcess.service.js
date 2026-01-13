const sharp = require("sharp");
const { resizeToSquare, compressJpegUnderLimit } = require("../utils/sharp.util");

/**
 * Standardize the image:
 * - Resize/fit to 1200x1200 with white background (centers subject)
 * - Convert to JPG under 100KB via adaptive compression
 */
async function processToStandardJpg(inputBuffer) {
  // First resize and center onto 1200x1200 white canvas
  const { data: resizedBuffer } = await resizeToSquare(inputBuffer, 1200);

  // Then adaptively compress to keep under 100KB (min quality 50)
  const compressedBuffer = await compressJpegUnderLimit(
    resizedBuffer,
    100 * 1024,
    90,
    50,
    5
  );

  return compressedBuffer;
}

module.exports = {
  processToStandardJpg,
};

