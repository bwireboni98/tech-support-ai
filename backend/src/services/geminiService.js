import { GoogleGenAI } from '@google/genai';
import { env, isGeminiConfigured } from '../config/env.js';
import { buildTechAdvisorPrompt } from '../prompts/techAdvisorPrompt.js';
import { HttpError } from '../utils/httpError.js';
import { logger } from '../utils/logger.js';

let defaultClient = null;

function getGeminiClient() {
  if (!isGeminiConfigured()) {
    throw new HttpError(503, 'Google Gemini API is not configured. Set GEMINI_API_KEY on the backend.');
  }

  if (!defaultClient) {
    defaultClient = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }

  return defaultClient;
}

/**
 * Maps stored DB messages ({ role: 'user' | 'assistant', message })
 * into Google Gemini `contents` format ({ role: 'user' | 'model', parts: [{ text }] }).
 */
export function formatMessagesForGemini(messages = []) {
  return messages.map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(msg.message ?? '') }]
  }));
}

/**
 * Sends a conversation to Google Gemini and returns the generated text answer.
 * Accepts optional dependency injection for unit testing without live API calls.
 */
export async function generateTechAdvice({ messages, context = null, client = null, model = env.geminiModel }) {
  const aiClient = client || getGeminiClient();
  const contents = formatMessagesForGemini(messages);
  const systemInstruction = buildTechAdvisorPrompt(context);

  try {
    const response = await aiClient.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction
      }
    });

    const answer = typeof response?.text === 'string' ? response.text.trim() : '';

    if (!answer) {
      throw new HttpError(502, 'The AI returned an empty response. Please try again.');
    }

    return answer;
  } catch (err) {
    if (err instanceof HttpError) {
      throw err;
    }

    logger.error('Google Gemini API error', {
      model,
      error: err?.message
    });

    throw new HttpError(502, 'The AI service is currently unavailable. Please try again.');
  }
}
