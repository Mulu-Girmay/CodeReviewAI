import express, { type Express } from 'express';

import { requestLogger } from '../middleware/requestLogger.js';

export const createExpressApp = (): Express => {
  const app = express();

  // Log incoming HTTP requests.
  app.use(requestLogger);

  // Parse incoming request bodies.
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  return app;
};
