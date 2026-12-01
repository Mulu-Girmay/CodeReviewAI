import { useEffect } from 'react'
import { useAppSelector } from '../store/hooks'

export function ThemeProvider() {
  const theme = useAppSelector((state) => state.ui.theme)

  useEffect(() => {
    const root = document.documentElement

    root.classList.toggle('dark', theme === 'dark')

    localStorage.setItem('theme', theme)
  }, [theme])

  return null
}
