import app from './app.js';
import { env } from './config/environment.js';
import logger from './infrastructure/logger/winston.js';

app.listen(env.PORT, () => {
  logger.info(`Server running on port ${env.PORT}`);
});
