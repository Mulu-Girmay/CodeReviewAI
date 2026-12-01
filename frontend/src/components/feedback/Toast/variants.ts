import { CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react'
import type { ToastVariant } from './types'
export const variantStyles: Record<ToastVariant, string> = {
  success: 'border-success/30 bg-surface text-success',
  error: 'border-danger/30 bg-surface text-danger',
  warning: 'border-warning/30 bg-surface text-warning',
  info: 'border-info/30 bg-surface text-info',
}
export const variantIcons = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
}
