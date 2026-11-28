# API v1 Specification & OpenAPI Reference

## Base URL
- **Production:** `https://your-backend.onrender.com/api/v1`
- **Development:** `http://localhost:5000/api/v1`

---

## Standard Response Format

### Success Response (2xx)
```json
{
  "success": true,
  "message": "Request completed successfully",
  "data": {},
  "timestamp": "2026-11-28T16:22:32.481Z"
}
```

### Error Response (4xx / 5xx)
```json
{
  "success": false,
  "message": "Validation failed",
  "error": {
    "code": "VALIDATION_ERROR",
    "details": {
      "email": ["Email must be a valid email address."]
    }
  },
  "timestamp": "2026-11-28T16:22:32.556Z"
}
```

---

## Key Endpoints

### 1. Health Check
`GET /api/v1/health`
- **Status:** 200 OK
- **Payload:**
```json
{
  "success": true,
  "message": "API health verified successfully",
  "data": {
    "apiStatus": "healthy",
    "serverStatus": "running",
    "environment": "development",
    "apiVersion": "v1",
    "uptimeSeconds": 142,
    "service": "Naga Seshu Kumar Portfolio REST API"
  },
  "timestamp": "2026-11-28T16:22:32.481Z"
}
```

### 2. Contact Inquiries
`POST /api/v1/contact`
- **Rate Limit:** 15 requests / hour
- **Headers:** `Content-Type: application/json`
- **Request Body:**
```json
{
  "name": "Alex Mercer",
  "email": "alex@mercer.dev",
  "message": "Great 3D developer portfolio! Let's connect."
}
```
- **Validation Rules:**
  - `name`: Required, min 2 characters
  - `email`: Required, valid email format
  - `message`: Required, min 5 characters
