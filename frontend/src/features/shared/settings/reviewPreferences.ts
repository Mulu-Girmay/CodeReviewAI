export const reviewLanguageValues = [
  'JAVASCRIPT',
  'TYPESCRIPT',
  'PYTHON',
  'JAVA',
  'CSHARP',
  'GO',
] as const

export type ReviewLanguagePreference = (typeof reviewLanguageValues)[number]

export function isReviewLanguagePreference(value: string): value is ReviewLanguagePreference {
  return reviewLanguageValues.some((language) => language === value)
}

export const reviewLanguageOptions: { value: ReviewLanguagePreference; label: string }[] = [
  { value: 'JAVASCRIPT', label: 'JavaScript' },
  { value: 'TYPESCRIPT', label: 'TypeScript' },
  { value: 'PYTHON', label: 'Python' },
  { value: 'JAVA', label: 'Java' },
  { value: 'CSHARP', label: 'C#' },
  { value: 'GO', label: 'Go' },
]

const DEFAULT_REVIEW_LANGUAGE_KEY = 'default-review-language'
const FALLBACK_REVIEW_LANGUAGE: ReviewLanguagePreference = 'TYPESCRIPT'

export function getDefaultReviewLanguage(): ReviewLanguagePreference {
  const savedLanguage = localStorage.getItem(DEFAULT_REVIEW_LANGUAGE_KEY)
  return (
    reviewLanguageValues.find((language) => language === savedLanguage) ?? FALLBACK_REVIEW_LANGUAGE
  )
}

export function setDefaultReviewLanguage(language: ReviewLanguagePreference): void {
  localStorage.setItem(DEFAULT_REVIEW_LANGUAGE_KEY, language)
}
