import Image from 'next/image'
import type { EditionPhoto } from '@/lib/art-radar-editions'
import { cn } from '@/lib/utils'

/** Small row of event photo thumbnails for past Art Radar edition cards. */
export function EditionPhotoStrip({
  photos,
  max = 4,
  className,
}: {
  photos: EditionPhoto[]
  max?: number
  className?: string
}) {
  if (photos.length === 0) return null
  const shown = photos.slice(0, max)
  const remaining = photos.length - shown.length

  return (
    <div className={cn('grid grid-cols-4 gap-1.5', className)} aria-label={`${photos.length} photos`}>
      {shown.map((photo, i) => {
        const isLast = i === shown.length - 1 && remaining > 0
        return (
          <div
            key={photo.src}
            className="relative aspect-square overflow-hidden rounded-sm bg-[#ECE3D5]"
          >
            <Image src={photo.src} alt={photo.alt} fill className="object-cover" sizes="120px" />
            {isLast && (
              <span className="absolute inset-0 flex items-center justify-center bg-[#2A2420]/55 text-xs font-semibold text-[#ECE3D5]">
                +{remaining}
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}
