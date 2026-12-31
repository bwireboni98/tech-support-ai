# Stakeholder Requirement Alignment

This document traces every requirement from the reference stakeholder specification (*Tanzania Maize AI API using Laravel and OpenAI*) to our **Tech Support AI** vision and chosen technology stack.

> We preserve **100% of the stakeholder's functional, architectural, security, and extensibility requirements**, while adapting the **domain** (Tech & Device Advisory) and **technology stack** (Node.js, Neon DB, Google Gemini API, Vercel) to our own vision.

---

## 1. Requirement-by-Requirement Mapping

| # | Stakeholder Requirement (Reference Doc) | Tech Support AI Adaptation | Status |
| --- | --- | --- | --- |
| 1 | Web-based domain AI Assistant | Web-based **Tech Support AI** advising users on laptops, phones, tablets, desktops, and accessories based on work needs and budget | Planned |
| 2 | Use existing AI model via API (no training from scratch) | Uses **Google Gemini API** (`@google/genai`) with configurable `GEMINI_MODEL` env var | Planned |
| 3 | API key strictly hidden on backend (never exposed in frontend) | `GEMINI_API_KEY` lives exclusively in `backend/` env vars and Vercel server secrets | Designed |
| 4 | Specialized system instructions + rules + local context | Dedicated `backend/src/prompts/techAdvisorPrompt.js` covering device selection rules, budget trade-offs, local/currency context (e.g., TZS/USD), honest uncertainty, and off-topic redirection | Designed |
| 5 | Follow-up questions using conversation history | Stores all turns in Neon DB; loads the last 12 messages per conversation before calling Gemini | Designed |
| 6 | Two core tables (`conversations` & `messages` with FK + cascade delete + index) | `advice_conversations` and `advice_messages` in `database/migrations/` (PostgreSQL DDL matching exact column semantics and `(conversation_id, id)` index) | Designed |
| 7 | `POST` ask endpoint with validation (`question`: 2–5000 chars, optional existing `uuid`) | `POST /api/advice/ask` (with optional structured `context` for work type & budget) | Designed |
| 8 | `GET` history endpoint returning ordered messages by UUID | `GET /api/advice/history/:uuid` | Designed |
| 9 | Rate limiting (10 req/min per IP) | Express rate-limiting middleware on `/api/advice/*` (`10` req / `1` min per IP) | Designed |
| 10 | REST / JSON API format | All endpoints return structured `{ success, ... }` JSON responses | Designed |
| 11 | Error handling & logging without leaking internals | Server-side structured logging; clean `502`/`500` JSON errors to clients | Designed |
| 12 | Architecture prepared for future verified documents / research data | Separate `database/`, `src/prompts/`, and `src/services/` layers ready for future device catalog & RAG (`pgvector` on Neon) | Designed |
| 13 | Optional authentication initially | Deferred to Phase 3; schema & API are auth-ready without blocking MVP | Planned |

---

## 2. Technology Stack Substitution

| Component | Reference Document | Our Vision (Chosen Stack) | Reason |
| --- | --- | --- | --- |
| Backend Framework | Laravel 11+ (PHP) | **Node.js + Express** | Unified JavaScript/TypeScript ecosystem, fast serverless cold starts on Vercel |
| AI Provider | OpenAI Responses API | **Google Gemini API** | Modern multimodal/text models, flexible pricing/quotas, clean SDK |
| Database | MySQL or PostgreSQL | **Neon DB (Serverless PostgreSQL)** | Branching, autoscaling, pooled serverless connections, native `pgvector` support for future RAG |
| Frontend | Laravel Blade, HTML, CSS, JS | **React + Vite** (`frontend/`) | Clean separation from backend, interactive device-advice & chat UX |
| Hosting / Deployment | Self-hosted PHP server | **Vercel** | Native deployments for both React frontend and Node.js backend functions |

---

## 3. Core Tech Advice Domain Rules (Prompt Specialization)

Mirroring the reference document's agricultural answering rules, our Tech Advisor prompt enforces:

1. Recommend devices strictly matching the user's **work profile**, **budget**, and **priorities** (battery, portability, performance, screen, durability, repairability).
2. Always explain **why** a spec matters (e.g., RAM, SSD, CPU tier, GPU) in plain language.
3. Ask clarifying questions (budget, currency, country/region, primary tasks, new vs. refurbished) when missing.
4. Provide **good / better / alternative** options across budget tiers when helpful.
5. Never fabricate exact live retail prices or unverified benchmark numbers — clearly distinguish typical price ranges/estimates from verified specs.
6. Acknowledge regional availability and recommend checking trusted local retailers and warranties.
7. Be honest when unsure about a specific local model variant.
8. Politely redirect completely unrelated (non-tech) questions back to technology and device advice.
