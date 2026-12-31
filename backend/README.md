# Backend — Tech Support AI API (Node.js + Express)

Serverless-ready Node.js REST API connecting the frontend to **Neon PostgreSQL** and the **Google Gemini API**. All AI secrets stay strictly inside this folder.

## Setup

```bash
cd backend
npm install
cp .env.example .env
# Fill in DATABASE_URL (Neon) and GEMINI_API_KEY (Google AI Studio)
```

## Scripts

```bash
npm run dev     # Start local server with watch mode (http://localhost:3001)
npm start       # Start production server
npm test        # Run unit and HTTP route tests (no live API keys required)
```

## Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service, Neon DB connectivity, and Gemini config status |
| `POST` | `/api/advice/ask` | Submit a device/tech question with optional `conversation_uuid` and `context` |
| `GET` | `/api/advice/history/:uuid` | Retrieve ordered message history for a conversation |

### Example Request

```bash
curl -X POST http://localhost:3001/api/advice/ask \
  -H "Content-Type: application/json" \
  -d '{
    "question": "I am a CS student with a 1,500,000 TZS budget. Which laptop should I buy?",
    "context": {
      "work_type": "software development",
      "budget": 1500000,
      "currency": "TZS",
      "device_category": "laptop",
      "region": "Tanzania"
    }
  }'
```

## Structure

```text
backend/
├── api/
│   └── index.js                      # Vercel serverless entry
├── src/
│   ├── config/
│   │   ├── db.js                     # Pooled Neon PostgreSQL client
│   │   └── env.js                    # Environment config helper
│   ├── controllers/
│   │   ├── adviceController.js       # ask & history handlers
│   │   └── healthController.js       # health check handler
│   ├── middleware/
│   │   ├── errorHandler.js           # 404 & centralized error handler
│   │   ├── rateLimit.js              # Per-IP rate limiting (10 req/min)
│   │   └── validateAdvice.js         # Zod request validation
│   ├── prompts/
│   │   └── techAdvisorPrompt.js      # Specialized Tech Advice system prompt
│   ├── routes/
│   │   ├── adviceRoutes.js
│   │   └── index.js
│   ├── services/
│   │   ├── conversationService.js    # DB persistence & last-12 history
│   │   └── geminiService.js          # Google Gemini API client wrapper
│   ├── utils/
│   │   ├── httpError.js
│   │   └── logger.js
│   ├── app.js                        # Express app factory
│   └── server.js                     # Local HTTP server runner
├── test/
│   └── advice.test.js                # Unit & route smoke tests
├── .env.example
├── package.json
└── vercel.json
```
