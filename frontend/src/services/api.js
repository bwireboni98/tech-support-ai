const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

async function parseJsonSafe(response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

export async function fetchHealth() {
  const response = await fetch(`${API_BASE}/health`);
  const data = await parseJsonSafe(response);
  if (!response.ok) {
    throw new Error(data.message || 'Backend service unavailable.');
  }
  return data;
}

export async function askAdvisor({ question, conversationUuid = null, context = null }) {
  const payload = { question };
  if (conversationUuid) {
    payload.conversation_uuid = conversationUuid;
  }
  if (context && Object.keys(context).length > 0) {
    payload.context = context;
  }

  const response = await fetch(`${API_BASE}/advice/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const data = await parseJsonSafe(response);
  if (!response.ok || !data.success) {
    const err = new Error(data.message || 'Unable to get device advice right now.');
    err.status = response.status;
    throw err;
  }
  return data;
}

export async function fetchConversationHistory(uuid) {
  const response = await fetch(`${API_BASE}/advice/history/${encodeURIComponent(uuid)}`);
  const data = await parseJsonSafe(response);
  if (!response.ok || !data.success) {
    const err = new Error(data.message || 'Unable to load conversation history.');
    err.status = response.status;
    throw err;
  }
  return data;
}
