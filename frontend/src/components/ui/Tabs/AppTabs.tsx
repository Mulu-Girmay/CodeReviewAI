import { useState } from 'react'
import type { TabsProps } from './types'

export function AppTabs({ items, defaultValue, value, onValueChange }: TabsProps) {
  const [internalValue, setInternalValue] = useState(defaultValue ?? items[0]?.value ?? '')

  const activeValue = value ?? internalValue
  const activeTab = items.find((item) => item.value === activeValue)

  const handleTabChange = (newValue: string) => {
    if (value === undefined) {
      setInternalValue(newValue)
    }

    onValueChange?.(newValue)
  }

  return (
    <div className="w-full">
      <div role="tablist" className="flex gap-6 border-b border-border">
        {items.map((item) => {
          const isActive = item.value === activeValue

          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              id={`tab-${item.value}`}
              aria-selected={isActive}
              aria-controls={`panel-${item.value}`}
              onClick={() => handleTabChange(item.value)}
              className={`
                border-b-2 px-1 pb-3 text-sm font-medium transition-colors
                ${
                  isActive
                    ? 'border-primary text-primary'
                    : 'border-transparent text-text-secondary hover:text-text-primary'
                }
              `}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      {activeTab && (
        <div
          role="tabpanel"
          id={`panel-${activeTab.value}`}
          aria-labelledby={`tab-${activeTab.value}`}
          className="pt-5"
        >
          {activeTab.content}
        </div>
      )}
    </div>
  )
}
