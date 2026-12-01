import { AppIconButton } from '../Icon/AppIconButton'
import { X } from 'lucide-react'
import type { AlertProps } from './types'
import { variantIcons, variantStyles } from './variants'

export function AppAlert({
  variant = 'info',
  title,
  children,
  onClose,
  className = '',
  ...props
}: AlertProps) {
  const Icon = variantIcons[variant]

  return (
    <div
      role="alert"
      className={`
        flex items-start gap-3 rounded-lg border p-4
        ${variantStyles[variant]}
        ${className}
      `}
      {...props}
    >
      <Icon size={20} className="mt-0.5 shrink-0" aria-hidden="true" />

      <div className="min-w-0 flex-1">
        {title && <h3 className="mb-1 text-sm font-semibold">{title}</h3>}
        <div className="text-sm">{children}</div>
      </div>

      {onClose && (
        <AppIconButton
          icon={<X size={16} />}
          label="Dismiss alert"
          size="sm"
          variant="ghost"
          onClick={onClose}
          className="shrink-0"
        />
      )}
    </div>
  )
}
