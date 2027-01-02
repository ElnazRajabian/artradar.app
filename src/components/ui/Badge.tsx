import { cn } from '@/lib/utils'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'gold' | 'verified' | 'vip' | 'featured' | 'pro' | 'default'
  className?: string
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  const variants = {
    gold: 'bg-primary/10 text-ink-900 border border-primary/30',
    verified: 'bg-card text-ink-800 border border-ink-300',
    vip: 'bg-ink-900 text-cream border border-ink-900',
    featured: 'bg-primary text-ink-900 border border-primary',
    pro: 'bg-ink-900 text-cream border border-ink-900',
    default: 'bg-card text-ink-700 border border-ink-200',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em] px-2.5 py-0.5 rounded-full',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
