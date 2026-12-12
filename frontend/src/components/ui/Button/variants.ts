import type { ButtonVariant, ButtonSize } from './type'

export const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white dark:text-black hover:bg-primary-hover',

  secondary: 'border border-border bg-surface text-text-primary hover:bg-background',

  danger: 'bg-danger text-white hover:opacity-90',

  ghost: 'text-text-primary hover:bg-background',
}

export const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
}
