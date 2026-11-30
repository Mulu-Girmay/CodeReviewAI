import { useGetReviewsQuery } from '../api/reviewsApi'

export function ReviewsTest() {
  const { data, isLoading, isError, error } = useGetReviewsQuery()

  if (isLoading) {
    return <p>Loading reviews...</p>
  }

  if (isError) {
    return <p>Failed to load reviews: {JSON.stringify(error)}</p>
  }

  return (
    <div>
      <h2>Reviews</h2>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  )
}
