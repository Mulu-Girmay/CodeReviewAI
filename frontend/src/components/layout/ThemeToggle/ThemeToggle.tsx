import { Moon, Sun } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../../../app/store/hooks'
import { toggleTheme } from '../../../app/store/uiSlice'
import type { ButtonHTMLAttributes } from 'react'

export interface ThemeToggleProps extends ButtonHTMLAttributes<HTMLButtonElement> {}
export function ThemeToggle({ className = '', ...props }: ThemeToggleProps) {
  const dispatch = useAppDispatch()

  const theme = useAppSelector((state) => state.ui.theme)

  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={() => dispatch(toggleTheme())}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      className={`
        inline-flex size-10 items-center justify-center
        rounded-md text-text-secondary
        transition-colors hover:bg-background
        hover:text-text-primary
        ${className}
      `}
      {...props}
    >
      {isDark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
    </button>
  )
}
