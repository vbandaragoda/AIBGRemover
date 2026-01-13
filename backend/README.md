# Background Removal Backend API

AI-powered image background removal service built with Node.js and Express.

## Features

- ✅ Accept image uploads via multipart/form-data
- ✅ Remove background using external AI API (remove.bg)
- ✅ Standardize output: 1200×1200px, white background, centered product
- ✅ Adaptive JPEG compression (<100KB)
- ✅ CORS support for frontend integration
- ✅ Rate limiting protection
- ✅ Request logging
- ✅ Comprehensive error handling

## Prerequisites

- Node.js 18+ 
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the `backend` directory:
```env
PORT=4000
BG_API_URL=https://api.remove.bg/v1.0/removebg
BG_API_KEY=your-api-key-here
CORS_ORIGIN=*
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=10
NODE_ENV=development
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `4000` |
| `BG_API_URL` | Background removal API endpoint | Required |
| `BG_API_KEY` | API key for background removal service | Required |
| `CORS_ORIGIN` | Allowed frontend origins (comma-separated or `*` for all) | `*` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window in milliseconds | `900000` (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `10` |
| `NODE_ENV` | Environment (`development` or `production`) | `development` |

## Running

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

## API Endpoints

### POST /api/process-image

Process an image: remove background and standardize output.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Field name: `image`
- Max file size: 10MB
- Accepted formats: Image files (JPEG, PNG, etc.)

**Response:**
- Content-Type: `image/jpeg`
- Content-Disposition: `attachment; filename="processed.jpg"`
- Body: JPEG image buffer (1200×1200px, white background, <100KB)

**Example (curl):**
```bash
curl -X POST http://localhost:4000/api/process-image \
  -F "image=@/path/to/image.jpg" \
  -o processed.jpg
```

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "ok"
}
```

## Error Responses

| Status | Description |
|--------|-------------|
| `400` | Invalid file type, missing file, or wrong field name |
| `413` | File exceeds 10MB limit |
| `429` | Rate limit exceeded |
| `500` | Internal server error |
| `502` | Background removal API error |
| `504` | Request timeout |

## Testing

Run tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

## Project Structure

```
backend/
├── src/
│   ├── app.js                 # Express app configuration
│   ├── server.js              # Server entry point
│   ├── routes/
│   │   └── image.routes.js   # Image processing routes
│   ├── controllers/
│   │   └── image.controller.js # Request handlers
│   ├── services/
│   │   ├── bgRemoval.service.js    # Background removal API integration
│   │   └── imageProcess.service.js # Image standardization logic
│   ├── utils/
│   │   └── sharp.util.js      # Sharp image processing utilities
│   └── config/
│       └── env.js             # Environment configuration
├── __tests__/                 # Test files
├── .env                       # Environment variables (create this)
├── package.json
└── README.md
```

## Rate Limiting

The API is protected by rate limiting:
- Default: 10 requests per 15 minutes per IP
- Configurable via environment variables
- Returns `429 Too Many Requests` when exceeded

## CORS

CORS is enabled by default. Configure allowed origins via `CORS_ORIGIN`:
- `*` - Allow all origins (development)
- `http://localhost:3000` - Single origin
- `http://localhost:3000,https://yourdomain.com` - Multiple origins

## License

MIT
