import crypto from 'node:crypto';
import { query as defaultQuery } from '../config/db.js';
import { env } from '../config/env.js';

function createTitle(question) {
  const trimmed = question.trim();
  return trimmed.length > 100 ? `${trimmed.slice(0, 97)}...` : trimmed;
}

export async function findConversationByUuid(uuid, queryFn = defaultQuery) {
  const result = await queryFn(
    'SELECT id, uuid, title, created_at, updated_at FROM advice_conversations WHERE uuid = $1 LIMIT 1',
    [uuid]
  );
  return result.rows[0] || null;
}

export async function createConversation(question, queryFn = defaultQuery) {
  const uuid = crypto.randomUUID();
  const title = createTitle(question);

  const result = await queryFn(
    `INSERT INTO advice_conversations (uuid, title)
     VALUES ($1, $2)
     RETURNING id, uuid, title, created_at, updated_at`,
    [uuid, title]
  );

  return result.rows[0];
}

export async function saveMessage({ conversationId, role, message }, queryFn = defaultQuery) {
  const result = await queryFn(
    `INSERT INTO advice_messages (conversation_id, role, message)
     VALUES ($1, $2, $3)
     RETURNING id, conversation_id, role, message, created_at`,
    [conversationId, role, message]
  );

  await queryFn(
    'UPDATE advice_conversations SET updated_at = NOW() WHERE id = $1',
    [conversationId]
  );

  return result.rows[0];
}

/**
 * Fetches the latest N messages for a conversation in chronological order.
 * Mirrors the stakeholder spec: latest(12) -> reverse().
 */
export async function getRecentMessages(
  conversationId,
  limit = env.historyContextLimit,
  queryFn = defaultQuery
) {
  const result = await queryFn(
    `SELECT role, message, created_at
     FROM (
       SELECT id, role, message, created_at
       FROM advice_messages
       WHERE conversation_id = $1
       ORDER BY id DESC
       LIMIT $2
     ) recent
     ORDER BY id ASC`,
    [conversationId, limit]
  );

  return result.rows;
}

export async function getFullConversationHistory(conversationId, queryFn = defaultQuery) {
  const result = await queryFn(
    `SELECT role, message, created_at
     FROM advice_messages
     WHERE conversation_id = $1
     ORDER BY id ASC`,
    [conversationId]
  );

  return result.rows;
}
