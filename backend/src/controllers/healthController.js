import { checkDatabaseHealth } from '../config/db.js';
import { env, isGeminiConfigured } from '../config/env.js';

export async function getHealth(_req, res) {
  const database = await checkDatabaseHealth();
  const isHealthy = database.status !== 'unavailable';

  return res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    service: 'tech-support-ai-backend',
    status: isHealthy ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    database,
    ai: {
      provider: 'google-gemini',
      configured: isGeminiConfigured(),
      model: env.geminiModel
    }
  });
}
