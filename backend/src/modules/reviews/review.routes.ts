import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { requirePasswordChangeComplete } from '../../middleware/requirePasswordChangeComplete.js';
import { validateRequest } from '../../middleware/validateRequest.js';
import {
  cancelReviewController,
  createReviewController,
  deleteReviewController,
  getReviewController,
  listReviewsController,
  retryReviewController,
} from './review.controller.js';
import {
  reviewIdParamsSchema,
  reviewListQuerySchema,
  reviewActionBodySchema,
  reviewActionQuerySchema,
  reviewSubmissionSchema,
} from './review.validation.js';

const reviewRouter = Router();
reviewRouter.use(authenticate, requirePasswordChangeComplete);

reviewRouter.get(
  '/',
  authorize('DEVELOPER'),
  validateRequest(reviewListQuerySchema, 'query'),
  listReviewsController,
);

reviewRouter.get(
  '/:reviewId',
  authorize('DEVELOPER'),
  validateRequest(reviewIdParamsSchema, 'params'),
  getReviewController,
);

reviewRouter.post('/', validateRequest(reviewSubmissionSchema), createReviewController);

reviewRouter.post(
  '/:reviewId/cancel',
  authorize('DEVELOPER'),
  validateRequest(reviewIdParamsSchema, 'params'),
  validateRequest(reviewActionQuerySchema, 'query'),
  validateRequest(reviewActionBodySchema),
  cancelReviewController,
);

reviewRouter.post(
  '/:reviewId/retry',
  authorize('DEVELOPER'),
  validateRequest(reviewIdParamsSchema, 'params'),
  validateRequest(reviewActionQuerySchema, 'query'),
  validateRequest(reviewActionBodySchema),
  retryReviewController,
);

reviewRouter.delete(
  '/:reviewId',
  authorize('DEVELOPER'),
  validateRequest(reviewIdParamsSchema, 'params'),
  validateRequest(reviewActionQuerySchema, 'query'),
  validateRequest(reviewActionBodySchema),
  deleteReviewController,
);

export default reviewRouter;
