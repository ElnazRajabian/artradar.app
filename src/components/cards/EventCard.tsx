import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, MapPin, Star } from 'lucide-react'
import type { Event } from '@/types'
import { cn, formatDateRange, getPlaceholderImage, isEventActive } from '@/lib/utils'
import { EventTypeBadge } from '@/components/ui/EventTypeBadge'
import { Badge } from '@/components/ui/Badge'
import { EditionPhotoStrip } from '@/components/events/EditionPhotoStrip'
import { formatEditionLabel, getArtRadarEdition } from '@/lib/art-radar-editions'

interface EventCardProps {
  event: Event
  className?: string
  variant?: 'default' | 'compact' | 'featured'
  showArtists?: boolean
  showButton?: boolean
}

function eventStatus(event: Event, active: boolean) {
  if (active) return 'On now'
  if (event.end_date && new Date(event.end_date) < new Date()) return 'Ended'
  if (event.start_date && new Date(event.start_date) < new Date() && !event.end_date) return 'Ended'
  return null
}

export function EventCard({ event, className, variant = 'default', showArtists, showButton }: EventCardProps) {
  const edition = getArtRadarEdition(event.slug)
  const title = edition?.title ?? event.title
  const imageSrc = event.image_url || getPlaceholderImage('event', event.slug)
  const active = isEventActive(event.start_date, event.end_date)
  const status = eventStatus(event, active)
  const past = status === 'Ended'

  if (variant === 'compact') {
    return (
      <Link href={`/events/${event.slug}`} className={cn('group flex gap-3 items-start', className)}>
        <div className="relative w-20 h-16 rounded-md overflow-hidden shrink-0 bg-ink-100">
          <Image src={imageSrc} alt={title} fill className="object-cover" sizes="80px" />
        </div>
        <div className="flex-1 min-w-0">
          <EventTypeBadge type={event.event_type} size="sm" className="mb-1" />
          <h4 className="font-display text-sm font-bold text-ink-900 group-hover:text-primary transition-colors line-clamp-2 leading-tight">
            {title}
          </h4>
          <p className="text-xs text-primary font-display font-bold uppercase tracking-wide mt-0.5">
            {formatDateRange(event.start_date, event.end_date)}
          </p>
        </div>
      </Link>
    )
  }

  return (
    <Link href={`/events/${event.slug}`} className={cn('group block h-full', className)}>
      <article className={cn('h-full flex flex-col', past && 'opacity-90')}>
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-ink-100">
          <Image
            src={imageSrc}
            alt={title}
            fill
            className={cn(
              'object-cover transition-transform duration-700 group-hover:scale-[1.04]',
              past && 'grayscale-[0.45]'
            )}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          <div className="absolute top-3.5 left-3.5 flex flex-col gap-1.5">
            <EventTypeBadge type={event.event_type} />
            {event.is_featured && <Badge variant="featured"><Star size={10} fill="currentColor" /> Featured</Badge>}
            {active && <Badge variant="featured">On now</Badge>}
          </div>
          {event.vip_access && (
            <div className="absolute top-3.5 right-3.5">
              <Badge variant="vip">VIP</Badge>
            </div>
          )}
        </div>

        <div className="pt-4 flex-1 flex flex-col gap-2.5 min-w-0">
          {edition && (
            <p className="type-eyebrow">{formatEditionLabel(edition.edition)}</p>
          )}

          {(event.start_date || event.end_date || status) && (
            <div className="flex items-center justify-between gap-3 font-display text-sm font-bold uppercase tracking-[0.06em] text-primary">
              <span>{formatDateRange(event.start_date, event.end_date)}</span>
              {status && !active && (
                <span className="text-xs tracking-[0.14em] text-ink-500">{status}</span>
              )}
            </div>
          )}

          <h3 className={cn(
            'type-card-title group-hover:text-primary transition-colors line-clamp-2',
            variant === 'featured' && 'text-h3'
          )}>
            {title}
          </h3>

          {edition && (
            <p className="text-sm text-ink-600 line-clamp-3">{edition.summary}</p>
          )}

          {showArtists && event.artists && event.artists.length > 0 && (
            <p className="text-sm text-ink-600 line-clamp-2">
              {event.artists.map((a) => a.name).join(', ')}
            </p>
          )}

          {(event.gallery || event.location) && (
            <p className="flex items-start gap-2 text-sm text-ink-500 mt-auto">
              <MapPin size={16} strokeWidth={1.7} className="shrink-0 mt-0.5 text-primary" />
              <span className="line-clamp-1">
                {[event.gallery?.name, event.location].filter(Boolean).join(', ')}
              </span>
            </p>
          )}

          {edition && edition.photos.length > 2 && (
            <EditionPhotoStrip photos={edition.photos.slice(1)} className="pt-1" />
          )}

          {showButton && (
            <span className="radar-more mt-2 self-start">
              View event <ArrowRight size={14} />
            </span>
          )}
        </div>
      </article>
    </Link>
  )
}
