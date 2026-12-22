import * as React from 'react'

import { cn } from '@/lib/utils'

export function Alert({
  variant = 'info',
  className,
  ...props
}: React.ComponentProps<'div'> & { variant?: 'info' | 'error' | 'success' }) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-md border px-4 py-3 text-sm',
        variant === 'info' && 'border-border bg-muted text-foreground',
        variant === 'error' && 'border-danger/30 bg-danger/10 text-danger',
        variant === 'success' && 'border-success/30 bg-success/10 text-success',
        className,
      )}
      {...props}
    />
  )
}
