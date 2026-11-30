import { baseApi } from '../../../app/store/baseApi'

export const reviewsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getReviews: builder.query<unknown[], void>({
      query: () => '/reviews',
    }),
  }),
})

export const { useGetReviewsQuery } = reviewsApi
