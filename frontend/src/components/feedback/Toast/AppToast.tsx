import { X } from 'lucide-react'

import { AppIconButton } from '../../ui/Icon/AppIconButton'
import type { ToastItem } from './types'
import { variantIcons, variantStyles } from './variants'
interface ToastProps {
  toast: ToastItem
  onClose: (id: string) => void
}

export function AppToast({ toast, onClose }: ToastProps) {
  const Icon = variantIcons[toast.variant]

  return (
    <div
      role="status"
      className={`
        flex items-center gap-3 rounded-lg border p-4 shadow-lg
        ${variantStyles[toast.variant]}
      `}
    >
      <Icon size={20} className="shrink-0" aria-hidden="true" />

      <p className="flex-1 text-sm text-text-primary">{toast.message}</p>

      <AppIconButton
        icon={<X size={16} />}
        label="Dismiss notification"
        size="sm"
        onClick={() => onClose(toast.id)}
      />
    </div>
  )
}
