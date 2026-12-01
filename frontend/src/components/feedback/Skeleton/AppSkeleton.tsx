import type { SkeletonProps } from './types'

export function AppSkeleton({
  variant = 'text',
  width,
  height,
  animation = 'pulse',
  className = '',
  style,
  ...props
}: SkeletonProps) {
  const variantStyles = {
    text: 'rounded-md',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
  }

  return (
    <div
      aria-hidden="true"
      className={`
        bg-border
        ${variantStyles[variant]}
        ${animation === 'pulse' ? 'animate-pulse' : ''}
        ${className}
      `}
      style={{
        width: width ?? (variant === 'text' ? '100%' : undefined),
        height: height ?? (variant === 'text' ? '1rem' : undefined),
        ...style,
      }}
      {...props}
    />
  )
}
