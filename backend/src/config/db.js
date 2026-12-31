import pg from 'pg';
import { env, isDatabaseConfigured } from './env.js';
import { HttpError } from '../utils/httpError.js';
import { logger } from '../utils/logger.js';

const { Pool } = pg;

let pool = null;

function createPool() {
  const isLocal = env.databaseUrl.includes('localhost') || env.databaseUrl.includes('127.0.0.1');

  const newPool = new Pool({
    connectionString: env.databaseUrl,
    ssl: isLocal ? false : { rejectUnauthorized: false },
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000
  });

  newPool.on('error', (err) => {
    logger.error('Unexpected PostgreSQL pool error', { error: err.message });
  });

  return newPool;
}

export function getPool() {
  if (!isDatabaseConfigured()) {
    throw new HttpError(503, 'Database is not configured. Set DATABASE_URL on the backend.');
  }

  if (!pool) {
    pool = createPool();
  }

  return pool;
}

export async function query(text, params = []) {
  const activePool = getPool();
  return activePool.query(text, params);
}

export async function checkDatabaseHealth() {
  if (!isDatabaseConfigured()) {
    return { configured: false, status: 'not_configured' };
  }

  try {
    await query('SELECT 1');
    return { configured: true, status: 'ok' };
  } catch (err) {
    logger.error('Database health check failed', { error: err.message });
    return { configured: true, status: 'unavailable' };
  }
}

export async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
