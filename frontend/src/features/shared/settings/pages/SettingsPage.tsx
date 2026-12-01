import { useState, type ChangeEvent } from 'react'
import { Code2, Moon, Sun } from 'lucide-react'
import { PageHeader } from '../../../../components/layout/PageHeader/AppPageHeader'
import { AppCard } from '../../../../components/ui/Card/AppCard'
import { AppSelect } from '../../../../components/ui/Selector/AppSelector'
import { useAppDispatch, useAppSelector } from '../../../../app/store/hooks'
import { setTheme } from '../../../../app/store/uiSlice'
import { AccountSection } from '../../account/pages/AccountPage'
import {
  getDefaultReviewLanguage,
  isReviewLanguagePreference,
  reviewLanguageOptions,
  setDefaultReviewLanguage,
} from '../reviewPreferences'

export function SettingsPage() {
  const dispatch = useAppDispatch()
  const theme = useAppSelector((state) => state.ui.theme)
  const [defaultLanguage, setDefaultLanguage] = useState(getDefaultReviewLanguage)

  const handleLanguageChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const language = event.currentTarget.value
    if (!isReviewLanguagePreference(language)) return

    setDefaultLanguage(language)
    setDefaultReviewLanguage(language)
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7">
      <PageHeader
        title="Account & system settings"
        description="Manage your account and preferences for your CodeReview AI experience."
      />

      <AccountSection />

      <section className="space-y-5" aria-labelledby="system-settings-title">
        <div>
          <h2 id="system-settings-title" className="text-xl font-semibold text-text-primary">
            System preferences
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            These preferences are saved in this browser and apply across the app.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <AppCard>
            <div className="mb-5 flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-background text-text-secondary">
                <Sun size={18} aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-base font-semibold text-text-primary">Appearance</h3>
                <p className="mt-1 text-sm text-text-secondary">
                  Choose the color theme used across your workspace.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3" aria-label="Color theme">
              <button
                type="button"
                aria-pressed={theme === 'light'}
                onClick={() => dispatch(setTheme('light'))}
                className={`flex items-center justify-center gap-2 rounded-md border px-4 py-3 text-sm font-medium transition-colors ${
                  theme === 'light'
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-text-secondary hover:bg-background'
                }`}
              >
                <Sun size={16} aria-hidden="true" />
                Light
              </button>
              <button
                type="button"
                aria-pressed={theme === 'dark'}
                onClick={() => dispatch(setTheme('dark'))}
                className={`flex items-center justify-center gap-2 rounded-md border px-4 py-3 text-sm font-medium transition-colors ${
                  theme === 'dark'
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-text-secondary hover:bg-background'
                }`}
              >
                <Moon size={16} aria-hidden="true" />
                Dark
              </button>
            </div>
          </AppCard>

          <AppCard>
            <div className="mb-5 flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-background text-text-secondary">
                <Code2 size={18} aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-base font-semibold text-text-primary">Review defaults</h3>
                <p className="mt-1 text-sm text-text-secondary">
                  Set the default language for new code reviews.
                </p>
              </div>
            </div>

            <AppSelect
              id="default-review-language"
              label="Default programming language"
              options={reviewLanguageOptions}
              value={defaultLanguage}
              onChange={handleLanguageChange}
              helperText="This is preselected when you create a new review. You can change it at any time."
            />
          </AppCard>
        </div>
      </section>
    </div>
  )
}
