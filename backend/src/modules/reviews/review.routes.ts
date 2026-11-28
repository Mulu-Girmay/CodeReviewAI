import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validateRequest } from '../../middleware/validateRequest.js';
import {
  createReviewController,
  getReviewController,
  listReviewsController,
} from './review.controller.js';
import {
  reviewIdParamsSchema,
  reviewListQuerySchema,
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

export default reviewRouter;
