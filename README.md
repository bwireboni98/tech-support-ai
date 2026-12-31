# Tech Support AI

An AI-powered **technology & device advisory platform** that helps users choose the right device (laptops, smartphones, tablets, desktops, and accessories) based on the **work they do** and the **budget they have**.

This project follows the core stakeholder requirements from the reference AI assistant specification (secure backend-only AI API, specialized system instructions, multi-turn conversation history, persistent database schema, rate limiting, REST/JSON API, future RAG readiness) — re-imagined with our own vision and modern Node.js stack.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React + Vite (`frontend/`) |
| **Backend** | Node.js + Express (`backend/`) |
| **AI Provider** | Google Gemini API (server-side only via `GEMINI_API_KEY`) |
| **Database** | Neon DB — Serverless PostgreSQL (`database/`) |
| **Deployment** | Vercel (separate frontend & backend projects) |

---

## Repository Structure

```text
tech_support/
├── frontend/                  # Web UI (React + Vite)
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── styles/
│       └── types/
├── backend/                   # Node.js REST API (Express + Gemini + Neon)
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── prompts/
│       ├── routes/
│       ├── services/
│       └── utils/
├── database/                  # Neon PostgreSQL schema, migrations & seeds
│   ├── docs/
│   ├── migrations/
│   └── seeds/
├── docs/                      # Architecture, API contract, planning & workflow
│   ├── architecture.md
│   ├── api-contract.md
│   ├── stakeholder-alignment.md
│   ├── work-plan.md
│   └── git-workflow.md
└── .github/
    └── PULL_REQUEST_TEMPLATE.md
```

---

## Documentation

- [System Architecture](docs/architecture.md)
- [REST API Contract](docs/api-contract.md)
- [Stakeholder Requirement Alignment](docs/stakeholder-alignment.md)
- [Work Plan & Roadmap](docs/work-plan.md)
- [Git & PR Workflow](docs/git-workflow.md)
- [Database Schema](database/docs/schema.md)

---

## Branching Policy

- **`main`** is untouched (initial bootstrap only).
- **`develop`** is the default integration branch.
- Every feature lives on its own branch, uses atomic commits, and merges into `develop` via Pull Request.
