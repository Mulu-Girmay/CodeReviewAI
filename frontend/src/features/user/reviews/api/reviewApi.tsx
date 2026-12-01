import { baseApi } from '../../../../app/store/baseApi'
import type { ReviewSubmission } from '../schemas/reviewSubmissionSchema'

interface CreateReviewResponse {
  message: string
  data: unknown
}

export const reviewApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createReview: builder.mutation<CreateReviewResponse, ReviewSubmission>({
      query: (body) => ({
        url: '/reviews',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Review'],
    }),
  }),
})

export const { useCreateReviewMutation } = reviewApi
