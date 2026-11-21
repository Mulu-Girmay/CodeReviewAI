import express, { type Express } from 'express';

export const createExpressApp = (): Express => {
  const app = express();

  // Global middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  return app;
};
