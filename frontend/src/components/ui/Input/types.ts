import type { InputHTMLAttributes, ReactNode } from 'react'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  helperText?: string
  error?: string
  fullWidth?: boolean
  showPasswordToggle?: boolean
  startIcon?: ReactNode
  endIcon?: ReactNode
}
