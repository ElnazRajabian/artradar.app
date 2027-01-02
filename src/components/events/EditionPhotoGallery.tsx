import Image from 'next/image'
import type { EditionPhoto } from '@/lib/art-radar-editions'

/** Photo gallery on the detail page of a past Art Radar edition. */
export function EditionPhotoGallery({ photos, title }: { photos: EditionPhoto[]; title: string }) {
  if (photos.length === 0) return null

  return (
    <section aria-label={`Photos from ${title}`}>
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 className="type-h2">Photos</h2>
        <span className="text-sm text-ink-500">{photos.length} photos</span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((photo, i) => (
          <a
            key={photo.src}
            href={photo.src}
            target="_blank"
            rel="noopener noreferrer"
            className={
              'group relative block overflow-hidden rounded-md bg-[#ECE3D5] ' +
              (i === 0 ? 'col-span-2 aspect-[4/3] sm:col-span-2 sm:row-span-2' : 'aspect-[4/3]')
            }
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes={i === 0 ? '(max-width: 640px) 100vw, 560px' : '(max-width: 640px) 50vw, 280px'}
            />
          </a>
        ))}
      </div>
    </section>
  )
}
