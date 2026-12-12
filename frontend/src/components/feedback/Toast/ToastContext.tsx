import { useCallback, useState, type ReactNode } from 'react'

import type { ToastItem, ToastOptions, ToastVariant } from './types'

import { ToastContainer } from './ToastContainer'
import { ToastContext, type ToastContextValue } from './toastContext'

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const remove = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const addToast = useCallback(
    (variant: ToastVariant, message: string, options?: ToastOptions) => {
      const id = crypto.randomUUID()
      const duration = options?.duration ?? 4000

      setToasts((current) => [...current, { id, message, variant, duration }])

      if (duration > 0) {
        window.setTimeout(() => remove(id), duration)
      }
    },
    [remove],
  )

  const value: ToastContextValue = {
    success: (message, options) => addToast('success', message, options),
    error: (message, options) => addToast('error', message, options),
    warning: (message, options) => addToast('warning', message, options),
    info: (message, options) => addToast('info', message, options),
    remove,
  }

  return (
    <ToastContext.Provider value={value}>
      {children}

      <ToastContainer toasts={toasts} onClose={remove} />
    </ToastContext.Provider>
  )
}
