import type { RequestHandler } from 'express';
import { AppError } from '../../common/errors/app-error.js';
import {
  cancelReview,
  createReview,
  deleteReview,
  getReview,
  listReviews,
  retryReview,
} from './review.service.js';
import type { ReviewListQuery, ReviewSubmissionInput } from './review.validation.js';

export const createReviewController: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const review = await createReview(req.user, req.body as ReviewSubmissionInput);

    res.status(201).json({
      message: 'Review created successfully',
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

export const listReviewsController: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const data = await listReviews(req.user.id, req.query as unknown as ReviewListQuery);

    res.status(200).json({
      message: 'Reviews retrieved successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getReviewController: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const reviewId = req.params.reviewId;
    if (typeof reviewId !== 'string') {
      throw new AppError('Review ID is invalid', 400);
    }

    const review = await getReview(req.user.id, reviewId);

    res.status(200).json({
      message: 'Review retrieved successfully',
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

export const cancelReviewController: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const reviewId = req.params.reviewId;
    if (typeof reviewId !== 'string') {
      throw new AppError('Review ID is invalid', 400);
    }

    const data = await cancelReview(req.user.id, reviewId);

    res.status(200).json({
      message: 'Review cancelled successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const retryReviewController: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const reviewId = req.params.reviewId;
    if (typeof reviewId !== 'string') {
      throw new AppError('Review ID is invalid', 400);
    }

    const data = await retryReview(req.user.id, reviewId);

    res.status(200).json({
      message: 'Review retry prepared successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteReviewController: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const reviewId = req.params.reviewId;
    if (typeof reviewId !== 'string') {
      throw new AppError('Review ID is invalid', 400);
    }

    const data = await deleteReview(req.user.id, reviewId);

    res.status(200).json({
      message: 'Review deleted successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};
