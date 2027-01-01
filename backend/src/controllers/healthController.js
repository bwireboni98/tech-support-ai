import { checkDatabaseHealth } from '../config/db.js';
import { env, isGeminiConfigured } from '../config/env.js';
import { checkStorageHealth } from '../services/storageService.js';

export async function getHealth(_req, res) {
  const [database, storage] = await Promise.all([
    checkDatabaseHealth(),
    checkStorageHealth()
  ]);
  const isHealthy = database.status !== 'unavailable' && storage.status !== 'unavailable';

  return res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    service: 'tech-support-ai-backend',
    status: isHealthy ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    branch: env.neonBranch || undefined,
    database,
    storage,
    ai: {
      provider: 'google-gemini',
      configured: isGeminiConfigured(),
      model: env.geminiModel
    }
  });
}
