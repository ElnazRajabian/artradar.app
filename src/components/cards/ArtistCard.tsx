import Link from 'next/link'
import Image from 'next/image'
import { CheckCircle, Users } from 'lucide-react'
import type { Artist } from '@/types'
import { cn, getPlaceholderImage } from '@/lib/utils'

interface ArtistCardProps {
  artist: Artist
  className?: string
  variant?: 'default' | 'compact'
}

export function ArtistCard({ artist, className, variant = 'default' }: ArtistCardProps) {
  const imageSrc = artist.profile_image_url || getPlaceholderImage('artist', artist.slug)

  if (variant === 'compact') {
    return (
      <Link href={`/artists/${artist.slug}`} className={cn('group flex items-center gap-3', className)}>
        <div className="relative w-10 h-10 rounded-full overflow-hidden bg-ink-100 shrink-0">
          <Image src={imageSrc} alt={artist.name} fill className="object-cover" sizes="40px" />
        </div>
        <div>
          <p className="text-sm font-medium text-ink-900 group-hover:text-primary transition-colors flex items-center gap-1">
            {artist.name}
            {artist.is_verified && <CheckCircle size={12} className="text-primary" />}
          </p>
          <p className="text-xs text-ink-500">{artist.nationality}</p>
        </div>
      </Link>
    )
  }

  return (
    <Link href={`/artists/${artist.slug}`} className={cn('group block', className)}>
      <article>
        <div className="relative aspect-square overflow-hidden rounded-full bg-ink-100 shadow-[0_0_0_1px_rgb(243_75_33_/_0.45),0_0_0_10px_rgb(243_75_33_/_0.06)]">
          <Image
            src={imageSrc}
            alt={artist.name}
            fill
            className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        </div>
        <div className="pt-5 text-center">
          <div className="flex items-center justify-center gap-1.5">
            <h3 className="font-display text-[19px] font-bold leading-tight text-ink-900 group-hover:text-primary transition-colors line-clamp-1">
              {artist.name}
            </h3>
            {artist.is_verified && (
              <CheckCircle size={14} className="text-primary shrink-0" />
            )}
            {artist.pro_subscription_active && (
              <span className="text-[10px] bg-ink-900 text-cream px-1.5 py-0.5 rounded-full font-medium">PRO</span>
            )}
          </div>
          {(artist.nationality || artist.city) && (
            <p className="text-sm text-ink-500 mt-1 line-clamp-1">
              {[artist.nationality, artist.city].filter(Boolean).join(' · ')}
            </p>
          )}
          {artist.open_to_collaboration && (
            <p className="mt-2 inline-flex items-center gap-1 text-xs text-primary">
              <Users size={10} />
              Open to Collab
            </p>
          )}
        </div>
      </article>
    </Link>
  )
}
