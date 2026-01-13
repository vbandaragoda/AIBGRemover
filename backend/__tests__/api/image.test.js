const request = require("supertest");
const app = require("../../src/app");
const path = require("path");
const fs = require("fs");

describe("POST /api/process-image", () => {
  // Helper to create a test image buffer
  function createTestImageBuffer() {
    // Create a minimal 1x1 PNG buffer for testing
    // This is a valid PNG file header + minimal data
    return Buffer.from(
      "89504e470d0a1a0a0000000d49484452000000010000000108060000003f6f480000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082",
      "hex"
    );
  }

  describe("Validation", () => {
    test("should return 400 if no file is provided", async () => {
      const response = await request(app)
        .post("/api/process-image")
        .expect(400);

      expect(response.body).toHaveProperty("error");
      expect(response.body.error).toContain("No image file provided");
    });

    test("should return 400 if non-image file is uploaded", async () => {
      const response = await request(app)
        .post("/api/process-image")
        .attach("image", Buffer.from("not an image"), "test.txt")
        .expect(400);

      expect(response.body).toHaveProperty("error");
      expect(response.body.error).toContain("Only image files are allowed");
    });

    test("should return 400 if wrong field name is used", async () => {
      const imageBuffer = createTestImageBuffer();
      const response = await request(app)
        .post("/api/process-image")
        .attach("wrong_field", imageBuffer, "test.png")
        .expect(400);

      expect(response.body).toHaveProperty("error");
      expect(response.body.error).toContain("Expected 'image' field");
    });

    test("should return 413 if file exceeds 10MB", async () => {
      // Create a buffer larger than 10MB
      const largeBuffer = Buffer.alloc(11 * 1024 * 1024); // 11MB
      const response = await request(app)
        .post("/api/process-image")
        .attach("image", largeBuffer, "large.jpg")
        .expect(413);

      expect(response.body).toHaveProperty("error");
      expect(response.body.error).toContain("10MB");
    });
  });

  describe("Rate Limiting", () => {
    test("should enforce rate limits", async () => {
      const imageBuffer = createTestImageBuffer();
      const config = require("../../src/config/env").getConfig();
      const maxRequests = config.RATE_LIMIT_MAX_REQUESTS;

      // Make requests up to the limit (they'll fail due to missing API config, but rate limit should work)
      for (let i = 0; i < maxRequests; i++) {
        await request(app)
          .post("/api/process-image")
          .attach("image", imageBuffer, "test.png");
      }

      // Next request should be rate limited
      const response = await request(app)
        .post("/api/process-image")
        .attach("image", imageBuffer, "test.png")
        .expect(429);

      expect(response.body).toHaveProperty("error");
      expect(response.body.error).toContain("Too many requests");
    });
  });

  describe("Health Check", () => {
    test("GET /health should return 200", async () => {
      const response = await request(app).get("/health").expect(200);

      expect(response.body).toEqual({ status: "ok" });
    });
  });
});
