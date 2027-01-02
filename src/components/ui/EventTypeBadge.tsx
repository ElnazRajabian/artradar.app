import { cn, EVENT_TYPE_CONFIG } from '@/lib/utils'
import type { EventType } from '@/types'

interface EventTypeBadgeProps {
  type: EventType | null
  className?: string
  size?: 'sm' | 'md'
}

export function EventTypeBadge({ type, className, size = 'md' }: EventTypeBadgeProps) {
  if (!type) return null
  const config = EVENT_TYPE_CONFIG[type]

  return (
    <span
      className={cn(
        'radar-pill',
        size === 'sm' && 'h-5 text-[10px] px-2',
        className
      )}
    >
      {config.label}
    </span>
  )
}
