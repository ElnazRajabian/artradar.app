import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PageHeaderProps {
  title: string
  description?: string
  eyebrow?: string
  className?: string
  dark?: boolean
}

export function PageHeader({ title, description, eyebrow, className, dark }: PageHeaderProps) {
  return (
    <header className={cn('relative mb-10 sm:mb-12', className)}>
      {eyebrow && (
        <p className={cn('radar-kicker mb-4', dark && 'text-primary')}>
          <span className="dot" aria-hidden />
          {eyebrow}
        </p>
      )}
      <h1 className={cn('type-h1', dark ? 'text-primary' : 'text-primary')}>{title}</h1>
      <span className="radar-rule" aria-hidden />
      {description && (
        <p className={cn('type-lead mt-5 max-w-2xl', dark ? 'text-ink-300' : 'text-ink-600')}>
          {description}
        </p>
      )}
    </header>
  )
}

interface SectionHeaderProps {
  title: string
  subtitle?: string
  linkHref?: string
  linkLabel?: string
  dark?: boolean
  className?: string
  index?: string
  kicker?: string
}

export function SectionHeader({
  title,
  subtitle,
  linkHref,
  linkLabel,
  dark,
  className,
  index,
  kicker,
}: SectionHeaderProps) {
  return (
    <div className={cn('flex items-end justify-between flex-wrap gap-4', className)}>
      <div className="max-w-3xl">
        {(index || kicker) && (
          <p className="radar-kicker mb-4">
            {index && <span>{index}</span>}
            {index && kicker && <span aria-hidden>·</span>}
            <span className="dot" aria-hidden />
            {kicker || title}
          </p>
        )}
        <h2 className={cn('type-section-title', dark ? 'text-primary' : 'text-primary')}>{title}</h2>
        <span className="radar-rule" aria-hidden />
        {subtitle && (
          <p className={cn('type-lead-sm mt-5', dark ? 'text-ink-400' : 'text-ink-600')}>{subtitle}</p>
        )}
      </div>
      {linkHref && linkLabel && (
        <Link href={linkHref} className="radar-more shrink-0">
          {linkLabel} <ArrowRight size={14} />
        </Link>
      )}
    </div>
  )
}

interface EmptyStateProps {
  title: string
  description?: string
  className?: string
  dark?: boolean
}

export function EmptyState({ title, description, className, dark }: EmptyStateProps) {
  return (
    <div className={cn('text-center py-20', dark ? 'text-ink-400' : 'text-ink-500', className)}>
      <p className={cn('type-empty-title mb-2', dark ? 'text-ink-300' : 'text-ink-700')}>{title}</p>
      {description && <p className="type-small">{description}</p>}
    </div>
  )
}

interface DetailTitleProps {
  children: React.ReactNode
  className?: string
  as?: 'h1' | 'h2'
}

export function DetailTitle({ children, className, as: Tag = 'h1' }: DetailTitleProps) {
  return <Tag className={cn(Tag === 'h1' ? 'type-detail-title' : 'type-h2', className)}>{children}</Tag>
}
