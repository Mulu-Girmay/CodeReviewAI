import type { ReviewLanguage, ReviewListItem, ReviewStatus } from '../../reviews/api/reviewApi'

export const languageOptions = [
  { value: 'all', label: 'All languages' },
  { value: 'JAVASCRIPT', label: 'JavaScript' },
  { value: 'TYPESCRIPT', label: 'TypeScript' },
  { value: 'PYTHON', label: 'Python' },
  { value: 'JAVA', label: 'Java' },
  { value: 'CSHARP', label: 'C#' },
  { value: 'GO', label: 'Go' },
]
export const EMPTY_REVIEWS: ReviewListItem[] = []

export const languageLabels: Record<ReviewLanguage, string> = {
  JAVASCRIPT: 'JavaScript',
  TYPESCRIPT: 'TypeScript',
  PYTHON: 'Python',
  JAVA: 'Java',
  CSHARP: 'C#',
  GO: 'Go',
}

export const statusPresentation: Record<
  ReviewStatus,
  { label: string; variant: 'default' | 'success' | 'warning' | 'danger' | 'info' }
> = {
  PENDING: { label: 'Pending', variant: 'warning' },
  PROCESSING: { label: 'Processing', variant: 'info' },
  COMPLETED: { label: 'Completed', variant: 'success' },
  FAILED: { label: 'Failed', variant: 'danger' },
  CANCELLED: { label: 'Cancelled', variant: 'default' },
}

export function getReviewName(review: ReviewListItem): string {
  return review.fileName ?? 'Pasted code'
}

export function getSummary(review: ReviewListItem): string {
  if (review.summary) return review.summary
  if (review.status === 'PENDING' || review.status === 'PROCESSING') {
    return 'Review is being analyzed'
  }
  if (review.status === 'FAILED') return 'Analysis failed'
  if (review.status === 'CANCELLED') return 'Review was cancelled'
  return 'Review completed'
}

export function getReviewErrorMessage(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'data' in error &&
    typeof error.data === 'object' &&
    error.data !== null &&
    'message' in error.data &&
    typeof error.data.message === 'string'
  ) {
    const message = error.data.message.trim()
    if (message) return message
  }

  return 'Unable to load your recent reviews. Please try again.'
}
