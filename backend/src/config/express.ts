import express, { type Express } from 'express';

import { requestLogger } from '../middleware/requestLogger.js';

export const createExpressApp = (): Express => {
  const app = express();

  // Log incoming HTTP requests.
  app.use(requestLogger);

  // Allow JSON encoding overhead beyond the review source-code limit.
  app.use('/api/reviews', express.json({ limit: '2mb' }));

  // Keep the default body limit for other routes.
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  return app;
};
