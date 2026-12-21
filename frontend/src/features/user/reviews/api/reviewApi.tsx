import { baseApi } from '../../../../app/store/baseApi'
import type { ReviewLanguagePreference } from '../../../shared/settings/reviewPreferences'
import type { ReviewSubmission } from '../schemas/reviewSubmissionSchema'

interface CreateReviewResponse {
  message: string
  data: {
    id: string
  }
}

export type ReviewStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED'
export type ReviewLanguage = ReviewLanguagePreference

export interface ReviewListItem {
  id: string
  inputType: 'PASTE' | 'FILE_UPLOAD'
  fileName: string | null
  programmingLanguage: ReviewLanguage
  status: ReviewStatus
  lineCount: number
  summary: string | null
  startedAt: string | null
  finishedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface ReviewsListResponse {
  message: string
  data: {
    reviews: ReviewListItem[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
  }
}

export interface ReviewFinding {
  id: string
  category: 'BUG' | 'SECURITY' | 'PERFORMANCE' | 'CODE_QUALITY'
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO'
  title: string
  description: string
  explanation: string
  lineStart: number | null
  lineEnd: number | null
  locationUnverified: boolean
  recommendation: string
  suggestedCode: string | null
  guidelineRefs?: string[]
  createdAt: string
}

export interface ReviewStatusTransition {
  id: string
  previousStatus: ReviewStatus | null
  newStatus: ReviewStatus
  reason: string | null
  createdAt: string
}

export interface ReviewDetail extends ReviewListItem {
  attemptCount: number
  reused: boolean
  provider: string | null
  model: string | null
  promptVersion: string | null
  explanationLevel: 'standard' | 'beginner'
  fixedCode: string | null
  failureReason: string | null
  failureMessage: string | null
  expiresAt: string
  source: { sourceCode: string } | null
  findings: ReviewFinding[]
  statusHistory: ReviewStatusTransition[]
}

export interface ReviewDetailResponse {
  message: string
  data: ReviewDetail
}

export interface ReviewUsageResponse {
  message: string
  data: {
    date: string
    used: number
    limit: number
    unlimited: boolean
    inputTokens: number
    outputTokens: number
  }
}

export const reviewApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getReviews: builder.query<
      ReviewsListResponse,
      { page?: number; limit?: number; status?: ReviewStatus }
    >({
      query: ({ page = 1, limit = 20, status } = {}) => ({
        url: '/reviews',
        params: { page, limit, ...(status ? { status } : {}) },
      }),
      providesTags: ['Review'],
    }),
    getReview: builder.query<ReviewDetailResponse, string>({
      query: (reviewId) => `/reviews/${reviewId}`,
      providesTags: (_result, _error, reviewId) => [{ type: 'Review', id: reviewId }],
    }),
    createReview: builder.mutation<CreateReviewResponse, ReviewSubmission>({
      query: (body) => ({
        url: '/reviews',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Review'],
    }),
    getUserReviewUsage: builder.query<ReviewUsageResponse, void>({
      query: () => '/users/me/usage',
      providesTags: ['Review'],
    }),
    retryReview: builder.mutation<
      { message: string; data: { reviewId: string; status: ReviewStatus } },
      string
    >({
      query: (reviewId) => ({
        url: `/reviews/${reviewId}/retry`,
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, reviewId) => [{ type: 'Review', id: reviewId }, 'Review'],
    }),
    deleteReview: builder.mutation<{ message: string; data: { reviewId: string } }, string>({
      query: (reviewId) => ({
        url: `/reviews/${reviewId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, reviewId) => [{ type: 'Review', id: reviewId }, 'Review'],
    }),
  }),
})

export const {
  useGetReviewsQuery,
  useGetReviewQuery,
  useCreateReviewMutation,
  useGetUserReviewUsageQuery,
  useRetryReviewMutation,
  useDeleteReviewMutation,
} = reviewApi
