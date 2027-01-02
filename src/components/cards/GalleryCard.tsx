import Link from 'next/link'
import Image from 'next/image'
import type { Gallery } from '@/types'
import { cn, getPlaceholderImage } from '@/lib/utils'

interface GalleryCardProps {
  gallery: Gallery
  className?: string
}

const TYPE_LABELS: Record<string, string> = {
  gallery: 'Gallery',
  museum: 'Museum',
  library: 'Library',
}

export function GalleryCard({ gallery, className }: GalleryCardProps) {
  const coverSrc = gallery.cover_image_url || getPlaceholderImage('gallery', gallery.slug)

  return (
    <Link href={`/galleries/${gallery.slug}`} className={cn('group block', className)}>
      <article>
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-ink-100">
          <Image
            src={coverSrc}
            alt={gallery.name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
          />
          {gallery.is_featured && (
            <div className="absolute top-3.5 left-3.5">
              <span className="radar-pill">Featured</span>
            </div>
          )}
        </div>
        <div className="pt-4 grid gap-2">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-600">
            {gallery.type && <span>{TYPE_LABELS[gallery.type] || gallery.type}</span>}
            {gallery.type && gallery.area && (
              <span className="inline-block w-1 h-1 rounded-full bg-primary/50" aria-hidden />
            )}
            {gallery.area && <span>{gallery.area}</span>}
          </p>
          <h3 className="font-display text-xl font-bold leading-tight text-ink-900 group-hover:text-primary transition-colors">
            {gallery.name}
          </h3>
          {gallery.upcoming_events_count !== undefined && gallery.upcoming_events_count > 0 && (
            <p className="text-sm text-primary font-medium">
              {gallery.upcoming_events_count} upcoming event{gallery.upcoming_events_count !== 1 ? 's' : ''}
            </p>
          )}
        </div>
      </article>
    </Link>
  )
}
