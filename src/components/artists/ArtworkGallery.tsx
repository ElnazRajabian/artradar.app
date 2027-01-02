import Image from 'next/image'
import { artworkDisplayTitle, artworkMetaLine } from '@/lib/artists/artworks'
import type { ArtistArtwork } from '@/types'

export function ArtworkGallery({ artworks }: { artworks: ArtistArtwork[] }) {
  if (artworks.length === 0) return null

  return (
    <div>
      <h2 className="type-h2 mb-3">Artworks</h2>
      <div className="gold-divider w-24 mb-4" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {artworks.map((artwork) => {
          const title = artworkDisplayTitle(artwork.title)
          return (
          <figure key={artwork.id} className="bg-card border border-ink-100 rounded-lg overflow-hidden">
            <div className="relative aspect-[4/3] bg-ink-100">
              <Image
                src={artwork.image_url}
                alt={title}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, 40vw"
              />
            </div>
            <figcaption className="p-3">
              <p className="type-card-title text-ink-900">{title}</p>
              {artworkMetaLine(artwork) && (
                <p className="text-sm text-ink-500 mt-0.5">{artworkMetaLine(artwork)}</p>
              )}
            </figcaption>
          </figure>
          )
        })}
      </div>
    </div>
  )
}
