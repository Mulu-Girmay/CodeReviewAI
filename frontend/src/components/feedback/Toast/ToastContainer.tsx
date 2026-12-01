import { AppToast } from './AppToast'
import type { ToastItem } from './types'

interface ToastContainerProps {
  toasts: ToastItem[]
  onClose: (id: string) => void
}

export function ToastContainer({ toasts, onClose }: ToastContainerProps) {
  return (
    <div
      aria-label="Notifications"
      className="
        pointer-events-none fixed right-4 top-4 z-50
        flex w-full max-w-sm flex-col gap-3
      "
    >
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <AppToast toast={toast} onClose={onClose} />
        </div>
      ))}
    </div>
  )
}
