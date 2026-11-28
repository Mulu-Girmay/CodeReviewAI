import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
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

reviewRouter.get(
  '/',
  authenticate,
  authorize('DEVELOPER'),
  validateRequest(reviewListQuerySchema, 'query'),
  listReviewsController,
);

reviewRouter.get(
  '/:reviewId',
  authenticate,
  authorize('DEVELOPER'),
  validateRequest(reviewIdParamsSchema, 'params'),
  getReviewController,
);

reviewRouter.post(
  '/',
  authenticate,
  validateRequest(reviewSubmissionSchema),
  createReviewController,
);

reviewRouter.post(
  '/:reviewId/cancel',
  authenticate,
  authorize('DEVELOPER'),
  validateRequest(reviewIdParamsSchema, 'params'),
  validateRequest(reviewActionQuerySchema, 'query'),
  validateRequest(reviewActionBodySchema),
  cancelReviewController,
);

reviewRouter.post(
  '/:reviewId/retry',
  authenticate,
  authorize('DEVELOPER'),
  validateRequest(reviewIdParamsSchema, 'params'),
  validateRequest(reviewActionQuerySchema, 'query'),
  validateRequest(reviewActionBodySchema),
  retryReviewController,
);

reviewRouter.delete(
  '/:reviewId',
  authenticate,
  authorize('DEVELOPER'),
  validateRequest(reviewIdParamsSchema, 'params'),
  validateRequest(reviewActionQuerySchema, 'query'),
  validateRequest(reviewActionBodySchema),
  deleteReviewController,
);

export default reviewRouter;
