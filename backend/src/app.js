import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import apiRoutes from './routes/index.js';
import { HttpError } from './utils/httpError.js';

function isSameOrigin(origin, req) {
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const forwardedHost = (req.headers['x-forwarded-host'] || '').toString().split(',')[0].trim().toLowerCase();
    const hostHeader = (req.headers.host || '').toString().trim().toLowerCase();
    return Boolean(
      (forwardedHost && originHost === forwardedHost) ||
      (hostHeader && originHost === hostHeader)
    );
  } catch {
    return false;
  }
}

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(
    cors((req, callback) => {
      const origin = req.headers.origin;
      const allowed =
        !origin ||
        isSameOrigin(origin, req) ||
        env.allowedOrigins.includes('*') ||
        env.allowedOrigins.includes(origin);

      if (allowed) {
        return callback(null, {
          origin: true,
          methods: ['GET', 'POST', 'OPTIONS'],
          allowedHeaders: ['Content-Type', 'Authorization']
        });
      }

      return callback(new HttpError(403, `Origin not allowed by CORS: ${origin}`));
    })
  );

  app.use(express.json({ limit: '1mb' }));

  app.use('/api', apiRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();
export default app;
