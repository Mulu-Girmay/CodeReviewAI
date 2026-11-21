import winston from 'winston';
import { env } from '../../config/environment.js';

const logger = winston.createLogger({
  level: env.NODE_ENV === 'development' ? 'debug' : 'info',

  defaultMeta: {
    service: 'code-review-backend',
  },

  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  ),

  transports: [new winston.transports.Console()],
});

export default logger;
