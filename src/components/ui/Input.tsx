import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          'w-full h-11 px-4 text-sm bg-paper border border-ink-300 rounded-lg text-ink-900 placeholder:text-ink-400',
          'focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/15',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          className
        )}
        {...props}
      />
    )
  }
)

Input.displayName = 'Input'

export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          'w-full px-4 py-3 text-sm bg-paper border border-ink-300 rounded-lg text-ink-900 placeholder:text-ink-400 resize-vertical',
          'focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/15',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          className
        )}
        {...props}
      />
    )
  }
)

Textarea.displayName = 'Textarea'

export function Label({ children, className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn('block text-sm font-medium text-ink-700 mb-1.5', className)}
      {...props}
    >
      {children}
    </label>
  )
}

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'w-full h-11 px-4 text-sm bg-paper border border-ink-300 rounded-full text-ink-900',
        'focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/15',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
}
