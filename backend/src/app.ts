import { createExpressApp } from './config/express.js';
import { exceptionHandler } from './middleware/exceptionHandler.js';

const app = createExpressApp();

// Register routes here later.

// Error handling must come after routes.
app.use(exceptionHandler);

export default app;
