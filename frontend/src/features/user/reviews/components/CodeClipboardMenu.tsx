import { useEffect, useRef, useState } from 'react'
import { Check, ClipboardPaste, Copy, MoreVertical, Scissors } from 'lucide-react'
import { AppIconButton } from '../../../../components/ui/Icon/AppIconButton'

interface CodeClipboardMenuProps {
  value: string
  onCut?: () => void
  onPaste?: (text: string) => void
  copyLabel?: string
  menuLabel?: string
  disabled?: boolean
}

export function CodeClipboardMenu({
  value,
  onCut,
  onPaste,
  copyLabel = 'Copy code',
  menuLabel = 'Code actions',
  disabled = false,
}: CodeClipboardMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [feedback, setFeedback] = useState<'copied' | 'cut' | 'pasted' | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return

    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const showFeedback = (next: 'copied' | 'cut' | 'pasted') => {
    setFeedback(next)
    window.setTimeout(() => {
      setFeedback((current) => (current === next ? null : current))
    }, 1500)
  }

  const handleCopy = async () => {
    if (disabled || !value) return
    try {
      await navigator.clipboard?.writeText(value)
      showFeedback('copied')
    } catch {
      // Clipboard access can be denied in restricted environments.
    } finally {
      setIsOpen(false)
    }
  }

  const handleCut = async () => {
    if (disabled || !value) return
    try {
      await navigator.clipboard?.writeText(value)
      onCut?.()
      showFeedback('cut')
    } catch {
      // Clipboard access can be denied in restricted environments.
    } finally {
      setIsOpen(false)
    }
  }

  const handlePaste = async () => {
    if (disabled || !onPaste) return
    try {
      const text = await navigator.clipboard?.readText()
      if (typeof text === 'string' && text.length > 0) {
        onPaste(text)
        showFeedback('pasted')
      }
    } catch {
      // Clipboard read requires user permission in some browsers.
    } finally {
      setIsOpen(false)
    }
  }

  return (
    <div ref={containerRef} className="relative inline-flex items-center gap-1">
      <AppIconButton
        icon={
          feedback === 'copied' || feedback === 'cut' ? (
            <Check size={14} className="text-success" />
          ) : (
            <Copy size={14} />
          )
        }
        label={copyLabel}
        size="sm"
        disabled={disabled || !value}
        onClick={() => void handleCopy()}
      />
      <AppIconButton
        icon={<MoreVertical size={14} />}
        label={menuLabel}
        size="sm"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
      />

      {isOpen && (
        <div
          role="menu"
          aria-label={menuLabel}
          className="absolute right-0 top-full z-30 mt-1 w-36 rounded-lg border border-border bg-surface py-1 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            disabled={!value}
            onClick={() => void handleCopy()}
            className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-text-primary hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Copy size={13} aria-hidden="true" />
            Copy
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={!value || !onCut}
            onClick={() => void handleCut()}
            className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-text-primary hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Scissors size={13} aria-hidden="true" />
            Cut
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={!onPaste}
            onClick={() => void handlePaste()}
            className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-text-primary hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ClipboardPaste size={13} aria-hidden="true" />
            Paste
          </button>
        </div>
      )}
    </div>
  )
}
