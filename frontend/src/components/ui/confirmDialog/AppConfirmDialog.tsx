import { AppButton } from '../Button/AppButton'
import { AppModal } from '../Modal/AppModal'
import type { ConfirmDialogProps } from './types'

export function AppConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  subtitle,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  isLoading = false,
  children,
}: ConfirmDialogProps) {
  return (
    <AppModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      size="sm"
      closeOnOverlayClick={!isLoading}
      footer={
        <>
          <AppButton variant="secondary" onClick={onClose} disabled={isLoading}>
            {cancelText}
          </AppButton>

          <AppButton variant={variant} onClick={onConfirm} loading={isLoading}>
            {confirmText}
          </AppButton>
        </>
      }
    >
      <p className="text-sm text-text-secondary">{description}</p>
      {children}
    </AppModal>
  )
}
