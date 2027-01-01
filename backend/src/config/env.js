import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '..', '..');
const repoRoot = path.resolve(backendRoot, '..');

// Load backend/.env first, then fall back to repo root .env.local / .env written by `neon deploy`.
dotenv.config({ path: path.join(backendRoot, '.env') });
dotenv.config({ path: path.join(repoRoot, '.env.local') });
dotenv.config({ path: path.join(repoRoot, '.env') });

function parsePositiveInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseOrigins(rawOrigins) {
  if (!rawOrigins || rawOrigins.trim() === '') {
    return ['http://localhost:5173', 'http://127.0.0.1:5173'];
  }
  return rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export const env = {
  port: parsePositiveInt(process.env.PORT, 3001),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: (process.env.DATABASE_URL || '').trim(),
  databaseUrlUnpooled: (process.env.DATABASE_URL_UNPOOLED || '').trim(),
  neonBranch: (process.env.NEON_BRANCH || '').trim(),
  storage: {
    accessKeyId: (process.env.AWS_ACCESS_KEY_ID || '').trim(),
    secretAccessKey: (process.env.AWS_SECRET_ACCESS_KEY || '').trim(),
    endpoint: (process.env.AWS_ENDPOINT_URL_S3 || '').trim(),
    region: (process.env.AWS_REGION || 'us-east-2').trim(),
    bucket: (process.env.NEON_STORAGE_BUCKET || 'uploads').trim()
  },
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim(),
  geminiTimeoutMs: parsePositiveInt(process.env.GEMINI_TIMEOUT_MS, 90000),
  allowedOrigins: parseOrigins(process.env.ALLOWED_ORIGINS),
  rateLimitWindowMs: parsePositiveInt(process.env.RATE_LIMIT_WINDOW_MS, 60000),
  rateLimitMaxRequests: parsePositiveInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10),
  historyContextLimit: parsePositiveInt(process.env.HISTORY_CONTEXT_LIMIT, 12)
};

export function isDatabaseConfigured() {
  return Boolean(env.databaseUrl);
}

export function isStorageConfigured() {
  return Boolean(
    env.storage.accessKeyId &&
    env.storage.secretAccessKey &&
    env.storage.endpoint
  );
}

export function isGeminiConfigured() {
  return Boolean(env.geminiApiKey);
}
