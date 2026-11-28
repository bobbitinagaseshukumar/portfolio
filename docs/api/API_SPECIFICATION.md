# API Specification & Communication Protocol

## 1. Base URL Configuration
- **Local Development:** `http://localhost:5000/api`
- **Production (Render):** Configured via environment variable `VITE_API_BASE_URL`.

## 2. Standard Response Envelope
All API endpoints return structured JSON envelopes.

### Success Response Format:
```json
{
  "status": "ok",
  "data": {}
}
```

### Error Response Format:
```json
{
  "status": "error",
  "statusCode": 404,
  "message": "Route not found",
  "timestamp": "2026-11-28T21:30:00.000Z"
}
```

## 3. Endpoints

### Health Check
- **Route:** `GET /api/health`
- **Description:** Verifies service availability, environment mode, and uptime.
- **Response (200 OK):**
```json
{
  "status": "ok",
  "service": "Naga Seshu Kumar Portfolio API",
  "environment": "development",
  "timestamp": "2026-11-28T21:40:00.000Z",
  "uptime": 142.8
}
```

### Generic Root Health Check
- **Route:** `GET /health`
- **Description:** Container and cloud orchestrator health probe.
- **Response (200 OK):**
```json
{
  "status": "ok",
  "service": "Portfolio API"
}
```
