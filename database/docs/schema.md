# Database Schema — Tech Support AI (Neon PostgreSQL)

## Core Tables (Phase 1)

### 1. `advice_conversations`

Stores each distinct advisory session so users can ask follow-up questions.

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `BIGSERIAL` | `PRIMARY KEY` | Internal numeric key |
| `uuid` | `UUID` | `NOT NULL UNIQUE` | Public conversation identifier returned to clients |
| `title` | `VARCHAR(255)` | `NULL` | Auto-generated from first question (truncated to 100 chars) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last update timestamp |

### 2. `advice_messages`

Stores user questions and assistant answers linked to a conversation.

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `BIGSERIAL` | `PRIMARY KEY` | Internal numeric key |
| `conversation_id` | `BIGINT` | `NOT NULL REFERENCES advice_conversations(id) ON DELETE CASCADE` | Parent conversation |
| `role` | `VARCHAR(16)` | `NOT NULL CHECK (role IN ('user', 'assistant'))` | Message author role |
| `message` | `TEXT` | `NOT NULL` | Full message body |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last update timestamp |

**Index:** `idx_advice_messages_conversation_id_id` on `(conversation_id, id)` for fast retrieval of the latest 12 messages and full chronological history.

---

## Planned Future Tables (Phase 4 — Verified Knowledge Base / RAG)

- `device_catalog`: verified device specs, categories, release years, and target work profiles.
- `device_price_ranges`: regional currency price bands (e.g., TZS, USD) with last-verified timestamps.
- `knowledge_chunks`: curated buying guides with `pgvector` embeddings for grounded Gemini answers.
