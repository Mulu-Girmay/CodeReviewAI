import './modules/reviews/review.worker.js';
import { startRecoveryScheduler } from './modules/reviews/review.recovery.js';
import logger from './infrastructure/logger/winston.js';

startRecoveryScheduler();

logger.info('Review worker and recovery scheduler started');
