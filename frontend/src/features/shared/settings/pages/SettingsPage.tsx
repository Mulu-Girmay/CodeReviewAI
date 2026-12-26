import { useState, type ChangeEvent } from 'react'
import { Code2, Moon, Sun } from 'lucide-react'
import { PageHeader } from '../../../../components/layout/PageHeader/AppPageHeader'
import { AppCard } from '../../../../components/ui/Card/AppCard'
import { AppSelect } from '../../../../components/ui/Selector/AppSelector'
import { AppTabs } from '../../../../components/ui/Tabs/AppTabs'
import type { TabItem } from '../../../../components/ui/Tabs/types'
import { useAppDispatch, useAppSelector } from '../../../../app/store/hooks'
import { setTheme } from '../../../../app/store/uiSlice'
import { ProfileSection, SecuritySection } from '../../account/pages/AccountPage'
import {
  getDefaultReviewLanguage,
  isReviewLanguagePreference,
  reviewLanguageOptions,
  setDefaultReviewLanguage,
} from '../reviewPreferences'

type SettingsTab = 'account' | 'security' | 'preferences'

export function SettingsPage() {
  const dispatch = useAppDispatch()
  const theme = useAppSelector((state) => state.ui.theme)
  const [activeTab, setActiveTab] = useState<SettingsTab>('account')
  const [defaultLanguage, setDefaultLanguage] = useState(getDefaultReviewLanguage)

  const handleLanguageChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const language = event.currentTarget.value
    if (!isReviewLanguagePreference(language)) return

    setDefaultLanguage(language)
    setDefaultReviewLanguage(language)
  }

  const preferencesContent = (
    <section className="space-y-5" aria-labelledby="system-settings-title">
      <div>
        <h2 id="system-settings-title" className="text-xl font-semibold text-text-primary">
          System preferences
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          These preferences are saved in this browser and apply across the app.
        </p>
      </div>

      <div className="grid max-w-xl gap-5 lg:grid-rows-2">
        <AppCard>
          <div className="mb-5 flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-background text-text-secondary">
              {theme === 'dark' ? (
                <Moon size={18} aria-hidden="true" />
              ) : (
                <Sun size={18} aria-hidden="true" />
              )}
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
                  ? 'border-primary bg-primary text-white shadow-sm dark:text-black'
                  : 'border-border bg-background/60 text-text-secondary hover:bg-background hover:text-text-primary'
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
                  ? 'border-primary bg-primary text-white shadow-sm dark:text-black'
                  : 'border-border bg-background/60 text-text-secondary hover:bg-background hover:text-text-primary'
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
  )

  const tabs: TabItem[] = [
    { label: 'Profile & Account', value: 'account', content: <ProfileSection /> },
    { label: 'Security', value: 'security', content: <SecuritySection /> },
    { label: 'Preferences', value: 'preferences', content: preferencesContent },
  ]

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Account & system settings"
        description="Manage your profile, password security, and workspace preferences."
      />

      <AppTabs
        items={tabs}
        value={activeTab}
        onValueChange={(value) => {
          if (value === 'account' || value === 'security' || value === 'preferences') {
            setActiveTab(value)
          }
        }}
      />
    </div>
  )
}
