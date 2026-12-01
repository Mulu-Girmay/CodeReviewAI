import { AlertCircle, AlertTriangle, CheckCircle, Info } from 'lucide-react'
import type { AlertVariant } from './types'
export const variantStyles: Record<AlertVariant, string> = {
  success: 'border-success/30 bg-success/10 text-success',
  warning: 'border-warning/30 bg-warning/10 text-warning',
  danger: 'border-danger/30 bg-danger/10 text-danger',
  info: 'border-info/30 bg-info/10 text-info',
}

export const variantIcons = {
  success: CheckCircle,
  warning: AlertTriangle,
  danger: AlertCircle,
  info: Info,
}
