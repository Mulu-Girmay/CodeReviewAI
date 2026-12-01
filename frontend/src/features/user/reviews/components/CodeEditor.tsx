import { forwardRef, useRef } from 'react'
import type { TextareaHTMLAttributes } from 'react'

interface CodeEditorProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'> {
  error?: string
  className?: string
}

export const CodeEditor = forwardRef<HTMLTextAreaElement, CodeEditorProps>(function CodeEditor(
  { error, onScroll, className = '', ...props },
  ref,
) {
  const gutterRef = useRef<HTMLDivElement>(null)
  const lineCount = Math.max(String(props.value ?? props.defaultValue ?? '').split('\n').length, 1)

  return (
    <div>
      <div
        className={`flex h-[min(60vh,42rem)] min-h-80 overflow-hidden rounded-lg border bg-surface ${
          error ? 'border-danger' : 'border-border'
        }`}
      >
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="select-none overflow-hidden bg-neutral-50 px-3 py-3 text-right font-mono text-xs leading-6 text-text-secondary dark:bg-neutral-900"
        >
          {Array.from({ length: lineCount }, (_, index) => (
            <div key={index}>{index + 1}</div>
          ))}
        </div>
        <textarea
          {...props}
          ref={ref}
          spellCheck={false}
          onScroll={(event) => {
            gutterRef.current?.scrollTo({ top: event.currentTarget.scrollTop })
            onScroll?.(event)
          }}
          className={`min-w-0 flex-1 resize-none overflow-auto bg-transparent px-3 py-3 font-mono text-xs leading-6 text-text-primary outline-none placeholder:text-text-secondary ${className}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error && props.id ? `${props.id}-error` : undefined}
        />
      </div>
      {error && (
        <p id={props.id ? `${props.id}-error` : undefined} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
})
