import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Star } from 'lucide-react'
import type { Collaboration } from '@/types'
import { cn, formatDate, getPlaceholderImage, isDeadlineOpen } from '@/lib/utils'
import { CollaborationCategoryBadge } from '@/components/ui/CollaborationCategoryBadge'
import { CollaborationRegionBadges } from '@/components/ui/CollaborationRegionBadges'
import { Badge } from '@/components/ui/Badge'

interface CollaborationCardProps {
  collaboration: Collaboration
  className?: string
  variant?: 'default' | 'list'
}

export function CollaborationCard({ collaboration, className, variant = 'default' }: CollaborationCardProps) {
  const imageSrc = collaboration.cover_image_url || getPlaceholderImage('collaboration', collaboration.slug)
  const open = isDeadlineOpen(collaboration.deadline)

  if (variant === 'list') {
    return (
      <Link
        href={`/collaboration/${collaboration.slug}`}
        className={cn(
          'group grid grid-cols-1 sm:grid-cols-[200px_minmax(0,1fr)_44px] items-center gap-4 sm:gap-6 py-5 border-b border-ink-200',
          !open && 'opacity-80',
          className
        )}
      >
        <div className="grid gap-1.5">
          <CollaborationCategoryBadge category={collaboration.category} size="sm" />
          {collaboration.deadline && (
            <p className="font-display text-xl font-bold text-ink-900">
              {formatDate(collaboration.deadline, 'dd MMM yyyy')}
            </p>
          )}
          {!open && <span className="text-xs uppercase tracking-[0.14em] text-ink-500 font-display font-semibold">Closed</span>}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <CollaborationRegionBadges regions={collaboration.regions} size="sm" />
            {collaboration.is_featured && (
              <Badge variant="featured">
                <Star size={10} fill="currentColor" /> Featured
              </Badge>
            )}
          </div>
          <h3 className="type-card-title group-hover:text-primary transition-colors line-clamp-2">
            {collaboration.title}
          </h3>
        </div>
        <span className="hidden sm:grid place-items-center w-11 h-11 rounded-full text-primary shadow-[inset_0_0_0_1.5px_rgb(243_75_33_/_0.45)] group-hover:bg-primary group-hover:text-ink-900 group-hover:shadow-none transition-colors">
          <ArrowRight size={18} />
        </span>
      </Link>
    )
  }

  return (
    <Link href={`/collaboration/${collaboration.slug}`} className={cn('group block h-full', className)}>
      <article className={cn('h-full flex flex-col', !open && 'opacity-80')}>
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-ink-100">
          <Image
            src={imageSrc}
            alt={collaboration.title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          <div className="absolute top-3.5 left-3.5 flex flex-col gap-1.5">
            <CollaborationCategoryBadge category={collaboration.category} />
            {collaboration.is_featured && (
              <Badge variant="featured">
                <Star size={10} fill="currentColor" /> Featured
              </Badge>
            )}
            {!open && <Badge>Closed</Badge>}
          </div>
        </div>
        <div className="pt-4 flex-1 flex flex-col gap-2.5">
          {collaboration.deadline && (
            <p className="font-display text-sm font-bold uppercase tracking-[0.06em] text-primary">
              {open ? 'Deadline ' : 'Closed '}
              {formatDate(collaboration.deadline, 'dd MMM yyyy')}
            </p>
          )}
          <h3 className="type-card-title group-hover:text-primary transition-colors line-clamp-2">
            {collaboration.title}
          </h3>
          <CollaborationRegionBadges regions={collaboration.regions} size="sm" />
          <span className="radar-more mt-auto self-start">
            View details <ArrowRight size={14} />
          </span>
        </div>
      </article>
    </Link>
  )
}
