# System Architecture — Tech Support AI

## 1. Vision & Domain

**Tech Support AI** is a web-based intelligent technology and device advisory assistant. It helps users choose the right device (laptops, smartphones, tablets, desktops, peripherals, networking gear) based on:

- **The work they do** (e.g., software development, graphic design, video editing, university coursework, accounting/office work, gaming, content creation, field work).
- **The budget they have** (flexible currency support, e.g., TZS / USD, with realistic trade-offs and upgrade paths).
- **Constraints & context** (portability, battery life, repairability, local availability, OS preference, longevity).

The system uses the **Google Gemini API** from a secure **Node.js** backend — no custom model training is required. The Gemini API key is strictly server-side and never exposed to the browser or client code.

---

## 2. Technology Stack

| Layer | Technology | Role |
| --- | --- | --- |
| Frontend | React + Vite (Node.js ecosystem) | Clean chat & guided device-advisor UI |
| Backend | Node.js + Express (REST / JSON) | Validation, rate limiting, Gemini orchestration, conversation persistence |
| AI Provider | Google Gemini API (`@google/genai`) | Domain-specialized advice via system instructions + conversation history |
| Database | Neon DB (Serverless PostgreSQL) | Persistent conversations and messages; future catalog/RAG storage |
| Deployment | Vercel | Frontend static hosting + Backend serverless Node.js functions |
| Auth (Phase 3+) | Optional initially (ready for JWT / Better Auth) | User accounts, saved device shortlists, personal history |

---

## 3. High-Level Architecture Diagram

```mermaid
flowchart TD
    User["User (Browser / Mobile)"] --> Frontend["Frontend Web App (React + Vite on Vercel)"]
    Frontend -->|"POST /api/advice/ask (JSON)"| Backend["Backend API (Node.js + Express on Vercel)"]
    Frontend -->|"GET /api/advice/history/:uuid"| Backend

    subgraph BackendLayer["Backend Security & Orchestration Layer"]
        RateLimit["Rate Limiter (10 req/min per IP)"]
        Validator["Input Validation (Zod / Express Validator)"]
        Prompt["System Instructions (Tech Advice Specialization)"]
        Controller["Advice Controller"]
    end

    Backend --> RateLimit --> Validator --> Controller
    Controller --> Prompt
    Controller -->|"Pooled SSL Connection"| NeonDB[("Neon PostgreSQL DB")]
    Controller -->|"Server-side API Key (GEMINI_API_KEY)"| Gemini["Google Gemini API"]
    Gemini -->|"Structured / Markdown Advice"| Controller
    Controller -->|"Save assistant reply & return JSON"| Frontend
```

---

## 4. Separation of Concerns (Monorepo Folder Strategy)

The repository is split into three independent top-level directories plus shared documentation:

```text
tech_support/
├── frontend/     # Web UI (no API keys, communicates strictly over HTTP with backend)
├── backend/      # Node.js REST API, Gemini integration, validation, rate limiting
├── database/     # Neon PostgreSQL SQL migrations, seeds, and schema documentation
├── docs/         # Architecture, API contract, stakeholder alignment, work plan, git rules
└── .github/      # PR templates and CI workflows (future)
```

Why separate folders?
- **Independent deployment on Vercel**: `frontend/` and `backend/` can each be deployed as separate Vercel projects with their own root directory and environment variables.
- **Clear security boundary**: Only `backend/` holds `GEMINI_API_KEY` and `DATABASE_URL`.
- **Database lifecycle ownership**: `database/` versions SQL migrations and seed scripts independently of application code.

---

## 5. Request Flow (`POST /api/advice/ask`)

1. User submits a question (and optional `conversation_uuid`, optional structured context like `work_type`, `budget`, `currency`).
2. Rate limiter enforces per-IP throttling (default: 10 requests per minute).
3. Request validator checks `question` (required string, 2–5000 chars) and `conversation_uuid` (nullable UUID that must exist if provided).
4. Controller finds the existing conversation in `advice_conversations` or creates a new one with a generated UUID and truncated title (first 100 chars).
5. User's message is saved to `advice_messages` with `role = 'user'`.
6. Controller retrieves the most recent 12 messages for that conversation (ordered chronologically) to support natural follow-up questions.
7. Backend calls the **Google Gemini API** using the configurable `GEMINI_MODEL` environment variable, system instructions (`techAdvisorPrompt`), and conversation history.
8. If Gemini fails or returns an empty response, backend logs the error server-side and returns a clean `502` JSON error without leaking internals or keys.
9. Assistant reply is saved to `advice_messages` with `role = 'assistant'`.
10. Backend returns JSON `{ success, conversation_uuid, question, answer }`.

---

## 6. Database Schema Overview (Neon PostgreSQL)

Two core tables mirror the stakeholder's conversation persistence requirement:

- **`advice_conversations`**: `id`, `uuid` (unique), `title` (nullable), `created_at`, `updated_at`
- **`advice_messages`**: `id`, `conversation_id` (FK → `advice_conversations.id`, `ON DELETE CASCADE`), `role` (`'user' | 'assistant'`), `message` (`TEXT`), `created_at`, `updated_at`, composite index on `(conversation_id, id)`

See [database/docs/schema.md](../database/docs/schema.md) for full SQL definitions and future RAG/device-catalog tables.

---

## 7. Security Principles

- `GEMINI_API_KEY` is stored exclusively in backend environment variables (`.env` locally, Vercel Environment Variables in production).
- Never commit `.env` files — only `.env.example` templates are tracked in Git.
- Validate all incoming payloads strictly before calling the database or Gemini API.
- Parameterized SQL queries only to prevent SQL injection.
- CORS restricted to configured `ALLOWED_ORIGINS` (the frontend domain).
- Per-IP rate limiting protects Gemini API quota and cost.
- Error responses never expose stack traces, SQL queries, or raw API keys.

---

## 8. Future-Ready Architecture (RAG & Verified Device Catalog)

Following the stakeholder requirement to prepare for adding verified domain documents later, the backend isolates:
- `src/prompts/` — system instructions separated from controller logic.
- `src/services/geminiService.js` — AI provider abstraction (model configurable via `GEMINI_MODEL`).
- `src/services/knowledgeService.js` (planned Phase 4) — pluggable retrieval layer for verified device specs, local price bands, and buying guides stored in Neon PostgreSQL (`pgvector` / full-text search).
