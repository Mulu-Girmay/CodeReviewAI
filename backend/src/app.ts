import { createExpressApp } from './config/express.js';
import { exceptionHandler } from './middleware/exceptionHandler.js';
import apiRouter from './config/routes.js';

const app = createExpressApp();

// Register API routes.
app.use('/api', apiRouter);

// Error handling must come after routes.
app.use(exceptionHandler);

export default app;
