# API Contract - Tech Support AI

Base URL:
- Local development: `http://localhost:3001/api`
- Production (Vercel): `https://<backend-project>.vercel.app/api`

Format: **REST / JSON** (`Content-Type: application/json`)

---

## Rate Limiting

All `/api/advice/*` endpoints enforce a per-client-IP rate limit:
- **Default limit:** `10 requests / 1 minute` (configurable via env variables)
- **Exceeded response:** HTTP `429 Too Many Requests`

```json
{
  "success": false,
  "message": "Too many requests. Please wait a minute and try again."
}
```

---

## Endpoints

### 1. Health Check
`GET /api/health`

Verifies that the API service is running.

**Response `200 OK`:**
```json
{
  "success": true,
  "service": "tech-support-ai-backend",
  "status": "ok",
  "timestamp": "2027-01-01T00:00:00.000Z"
}
```

---

### 2. Ask the Tech Advisor AI
`POST /api/advice/ask`

Submits a technology/device advisory question, persists the conversation and messages in Neon PostgreSQL, sends recent context (last 12 messages) to the Google Gemini API, and returns the advice.

**Request Body:**
```json
{
  "question": "I am a computer science student with a budget of 1,500,000 TZS. Which laptop should I buy?",
  "conversation_uuid": "optional-existing-uuid-v4",
  "context": {
    "work_type": "software_development",
    "budget": 1500000,
    "currency": "TZS",
    "device_category": "laptop"
  }
}
```

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `question` | `string` | Yes | Trimmed length: min `2`, max `5000` characters |
| `conversation_uuid` | `string (UUID)` | No | Nullable; if supplied, must exist in `advice_conversations` |
| `context` | `object` | No | Optional structured advisor inputs (`work_type`, `budget`, `currency`, `device_category`) |

**Success Response `200 OK`:**
```json
{
  "success": true,
  "conversation_uuid": "550e8400-e29b-41d4-a716-446655440000",
  "question": "I am a computer science student with a budget of 1,500,000 TZS. Which laptop should I buy?",
  "answer": "Here are practical laptop recommendations based on your budget and coursework..."
}
```

**Error Responses:**
- `400 Bad Request` / `422 Unprocessable Entity` - validation failure
- `404 Not Found` - supplied `conversation_uuid` does not exist
- `429 Too Many Requests` - rate limit exceeded
- `502 Bad Gateway` - Gemini API unavailable or returned an error/empty response
- `500 Internal Server Error` - unexpected server error

```json
{
  "success": false,
  "message": "The AI service is currently unavailable. Please try again."
}
```

---

### 3. Retrieve Conversation History
`GET /api/advice/history/:uuid`

Fetches the full ordered message history for an existing conversation.

**Path Parameters:**
| Parameter | Type | Description |
| --- | --- | --- |
| `uuid` | `string (UUID)` | Conversation UUID returned by `POST /api/advice/ask` |

**Success Response `200 OK`:**
```json
{
  "success": true,
  "conversation_uuid": "550e8400-e29b-41d4-a716-446655440000",
  "title": "I am a computer science student with a budget of 1,500,000 TZS...",
  "messages": [
    {
      "role": "user",
      "message": "I am a computer science student with a budget of 1,500,000 TZS. Which laptop should I buy?",
      "created_at": "2027-01-01T00:00:00.000Z"
    },
    {
      "role": "assistant",
      "message": "Here are practical laptop recommendations...",
      "created_at": "2027-01-01T00:00:02.000Z"
    }
  ]
}
```

**Error Responses:**
- `400 Bad Request` - invalid UUID format
- `404 Not Found` - conversation not found
