# Work Plan & Roadmap — Tech Support AI

This plan breaks delivery into focused phases so every feature is built on its own branch, committed atomically, reviewed via Pull Request into `develop`, and never pushed directly to `main`.

---

## Phase 0 — Foundation & Planning (Current Phase)

- [x] Initialize private GitHub repository (`bwireboni98/tech-support-ai`)
- [x] Establish `main` (untouched bootstrap) and `develop` (default integration branch)
- [x] Document system architecture, API contract, and stakeholder alignment
- [x] Document work plan, Git workflow, and PR template
- [x] Scaffold separate `frontend/`, `backend/`, and `database/` directory layouts

**Exit Criteria:** Clean repo layout, separate folders ready for implementation, all PRs merged into `develop`, `main` untouched.

---

## Phase 1 — Database & Backend MVP

**Goal:** Working REST API backed by Neon PostgreSQL and Google Gemini API.

1. `feat/neon-schema`: Run SQL migrations (`advice_conversations`, `advice_messages`) on a Neon dev branch and verify indexes/constraints.
2. `feat/backend-core`: Set up Express app, CORS, health check (`GET /api/health`), env config validation, and structured logger.
3. `feat/gemini-service`: Implement `@google/genai` service with configurable `GEMINI_MODEL` and `techAdvisorPrompt`.
4. `feat/advice-endpoints`: Implement `POST /api/advice/ask` (validation, persistence, last-12-message context, Gemini call) and `GET /api/advice/history/:uuid`.
5. `feat/rate-limiting`: Add per-IP rate limiting (10 req/min) and clean `429` / `502` / `500` error handling.
6. `test/backend-api`: Add integration & unit tests for validation, error states, and conversation history ordering.

**Exit Criteria:** Both endpoints pass local and Neon dev-branch testing with no API key exposure.

---

## Phase 2 — Frontend Web App

**Goal:** Fast, clean, mobile-friendly advisor interface for work-type + budget device recommendations.

1. `feat/frontend-setup`: Initialize React + Vite app in `frontend/` with design tokens and layout shell.
2. `feat/advisor-intake`: Add optional quick-filter bar (device type, work profile, budget + currency).
3. `feat/chat-interface`: Build multi-turn conversation UI with loading states, Markdown rendering, and copy/follow-up controls.
4. `feat/conversation-persistence`: Store active `conversation_uuid` locally and load past turns from `GET /api/advice/history/:uuid`.
5. `feat/frontend-error-states`: Handle rate limits (`429`), AI unavailability (`502`), and offline states gracefully.

**Exit Criteria:** End-to-end device advice and follow-up flow works smoothly on desktop and mobile.

---

## Phase 3 — Vercel Deployment & Hardening

**Goal:** Live staging & production environments on Vercel with Neon branches.

1. `chore/vercel-backend`: Configure Vercel serverless Node.js entry and production environment variables (`GEMINI_API_KEY`, `DATABASE_URL`, `ALLOWED_ORIGINS`).
2. `chore/vercel-frontend`: Configure Vercel static build for `frontend/` with `VITE_API_BASE_URL`.
3. `chore/ci-checks`: Add GitHub Actions workflow to lint, test, and verify PRs targeting `develop`.
4. Optional: `feat/auth`: Introduce user authentication for saved device shortlists across devices.

**Exit Criteria:** Deployed preview/staging apps verified end-to-end; CI green on `develop`.

---

## Phase 4 — Verified Knowledge Base & RAG (Future)

**Goal:** Fulfill the stakeholder's long-term extensibility requirement with curated device specs and local pricing data.

1. `feat/device-catalog-schema`: Add device specs, benchmark tiers, and regional price-range tables (with `pgvector` support on Neon).
2. `feat/rag-retrieval`: Add `knowledgeService.js` to ground Gemini recommendations in verified specs before generating answers.
3. `feat/feedback-loop`: Capture thumbs up/down feedback on recommendations to improve advisor prompts.

---

## Key Risks & Mitigations

| Risk | Mitigation |
| --- | --- |
| Gemini API key leaked to client | Strict folder separation; key only exists in `backend/` env & Vercel secrets |
| Runaway API costs / abuse | Per-IP rate limiting (10 req/min), max prompt length (5000 chars), clean timeouts |
| Outdated/hallucinated device prices | Prompt rules forbid fabricated prices; Phase 4 adds verified catalog grounding |
| Database cold starts / connection limits | Use Neon pooled serverless connection string and minimal query round-trips |
