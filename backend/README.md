# Backend — Tech Support AI API (Node.js + Express)

Serverless-ready Node.js REST API connecting the frontend to **Neon PostgreSQL** and the **Google Gemini API**. All AI secrets stay strictly inside this folder.

## Planned Structure

```text
backend/
├── src/
│   ├── config/        # Env parsing, Neon DB pool, Gemini config
│   ├── controllers/   # adviceController (ask, history), healthController
│   ├── middleware/    # Rate limiting, request validation, error handler
│   ├── prompts/       # Specialized Tech Advisor system instructions
│   ├── routes/        # Express API route definitions
│   ├── services/      # geminiService, conversationService, future knowledgeService
│   └── utils/         # Logger, UUID helpers, response formatters
├── .env.example       # Environment variable template (copy to .env locally)
├── package.json
├── vercel.json        # Vercel Node.js deployment configuration (placeholder)
└── README.md
```

## Security Rules

- Never expose `GEMINI_API_KEY` or `DATABASE_URL` in responses, logs, or frontend code.
- Restrict `ALLOWED_ORIGINS` to the deployed frontend URL.
