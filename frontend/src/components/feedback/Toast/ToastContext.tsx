import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

import type { ToastItem, ToastOptions, ToastVariant } from './types'

import { ToastContainer } from './ToastContainer'
interface ToastContextValue {
  success: (message: string, options?: ToastOptions) => void
  error: (message: string, options?: ToastOptions) => void
  warning: (message: string, options?: ToastOptions) => void
  info: (message: string, options?: ToastOptions) => void
  remove: (id: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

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

export function useToast() {
  const context = useContext(ToastContext)

  if (!context) {
    throw new Error('useToast must be used within ToastProvider')
  }

  return context
}
