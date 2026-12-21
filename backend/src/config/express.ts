import express, { type Express } from 'express';

import { env } from './environment.js';
import { requestLogger } from '../middleware/requestLogger.js';

export const createExpressApp = (): Express => {
  const app = express();
  app.set('trust proxy', env.TRUST_PROXY);

  // Log incoming HTTP requests.
  app.use(requestLogger);

  const frontendUrl = new URL(env.FRONTEND_URL);
  const allowedOrigins = new Set([frontendUrl.origin]);

  if (env.NODE_ENV !== 'production' && ['localhost', '127.0.0.1'].includes(frontendUrl.hostname)) {
    frontendUrl.hostname = frontendUrl.hostname === 'localhost' ? '127.0.0.1' : 'localhost';
    allowedOrigins.add(frontendUrl.origin);
  }

  app.use((req, res, next) => {
    const origin = req.get('Origin');

    if (origin) {
      res.vary('Origin');

      if (allowedOrigins.has(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
      }
    }

    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }

    return next();
  });

  // The source code limit is 1 MiB of raw text, but JSON escaping can make a byte
  // up to 6 bytes long (\u00XX for control characters). 7 MB covers that worst case.
  app.use('/api/reviews', express.json({ limit: '7mb' }));

  // Keep the default body limit for other routes.
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  return app;
};
