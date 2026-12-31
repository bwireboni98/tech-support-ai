-- Migration 001: Create advice_conversations table
-- Target: Neon PostgreSQL

CREATE TABLE IF NOT EXISTS advice_conversations (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL UNIQUE,
    title VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
