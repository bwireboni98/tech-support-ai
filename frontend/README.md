# Frontend — Tech Support AI Web App

Web interface for **Tech Support AI** allowing users to describe their work, budget, and priorities and receive tailored device recommendations in a multi-turn conversation.

## Planned Structure

```text
frontend/
├── public/            # Static assets & favicon
├── src/
│   ├── components/    # Chat window, message bubbles, intake filters
│   ├── pages/         # Advisor home & conversation history view
│   ├── services/      # HTTP client calling backend REST API
│   ├── styles/        # Global styles & design tokens
│   └── types/         # Shared request/response shapes
├── .env.example       # Public API base URL template
├── package.json
├── vercel.json        # Vercel static hosting configuration (placeholder)
└── README.md
```

## Security Rules

- **Never** store `GEMINI_API_KEY` or database credentials in `frontend/`.
- Communicate exclusively with the backend API via `VITE_API_BASE_URL`.
