-- Migration 002: Create advice_messages table
-- Target: Neon PostgreSQL

CREATE TABLE IF NOT EXISTS advice_messages (
    id BIGSERIAL PRIMARY KEY,
    conversation_id BIGINT NOT NULL
        REFERENCES advice_conversations(id)
        ON DELETE CASCADE,
    role VARCHAR(16) NOT NULL
        CHECK (role IN ('user', 'assistant')),
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_advice_messages_conversation_id_id
    ON advice_messages (conversation_id, id);
