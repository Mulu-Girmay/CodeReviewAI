import type { IconButtonProps } from './types'
import { sizeStyles, variantStyles } from './variants'

export function AppIconButton({
  icon,
  label,
  size = 'md',
  variant = 'ghost',
  className = '',
  type = 'button',
  ...props
}: IconButtonProps) {
  return (
    <button
      {...props}
      type={type}
      aria-label={label}
      className={`
        inline-flex shrink-0 items-center justify-center rounded-md
        transition-colors
        focus-visible:outline-2 focus-visible:outline-offset-2
        focus-visible:outline-primary
        disabled:cursor-not-allowed disabled:opacity-50
        ${sizeStyles[size]}
        ${variantStyles[variant]}
        ${className}
      `}
    >
      {icon}
    </button>
  )
}
